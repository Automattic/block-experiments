/**
 * Stop auto-rotating models for visitors who prefer reduced motion, as the editor does.
 *
 * <model-viewer> doesn't check the setting itself. render.php loads this script only
 * when a block on the page has auto-rotate turned on.
 */
( function () {
	const query = window.matchMedia( '(prefers-reduced-motion: reduce)' );
	const models = document.querySelectorAll(
		'.wp-block-a8c-model-viewer__component[auto-rotate]'
	);

	function update() {
		models.forEach( ( model ) =>
			model.toggleAttribute( 'auto-rotate', ! query.matches )
		);
	}

	update();

	// Follow the setting if the visitor changes it while the page is open.
	query.addEventListener( 'change', update );
} )();
