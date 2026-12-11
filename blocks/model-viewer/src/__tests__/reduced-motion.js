/**
 * Front-end script that stops auto-rotation for visitors who prefer reduced motion.
 */

// jsdom has no matchMedia, so fake the visitor's setting.
function mockReducedMotion( matches ) {
	const query = new EventTarget();
	query.matches = matches;
	window.matchMedia = jest.fn( () => query );

	return query;
}

function loadScript() {
	jest.isolateModules( () => require( '../../reduced-motion' ) );
}

function rotating() {
	return [
		...document.querySelectorAll( '.wp-block-a8c-model-viewer__component' ),
	].map( ( model ) => model.hasAttribute( 'auto-rotate' ) );
}

describe( 'reduced-motion', () => {
	beforeEach( () => {
		document.body.innerHTML = `
			<model-viewer class="wp-block-a8c-model-viewer__component" auto-rotate></model-viewer>
			<model-viewer class="wp-block-a8c-model-viewer__component"></model-viewer>
		`;
	} );

	afterEach( () => {
		delete window.matchMedia;
	} );

	it( 'keeps auto-rotate when the visitor has no preference', () => {
		mockReducedMotion( false );
		loadScript();

		expect( rotating() ).toEqual( [ true, false ] );
	} );

	it( 'stops auto-rotate when the visitor prefers reduced motion', () => {
		mockReducedMotion( true );
		loadScript();

		expect( rotating() ).toEqual( [ false, false ] );
	} );

	it( 'follows the setting when it changes, only for models set to rotate', () => {
		const query = mockReducedMotion( true );
		loadScript();

		query.matches = false;
		query.dispatchEvent( new Event( 'change' ) );
		expect( rotating() ).toEqual( [ true, false ] );

		query.matches = true;
		query.dispatchEvent( new Event( 'change' ) );
		expect( rotating() ).toEqual( [ false, false ] );
	} );
} );
