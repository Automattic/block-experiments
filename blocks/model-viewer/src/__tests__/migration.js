/**
 * External dependencies
 */
import fs from 'fs';
import path from 'path';

/**
 * WordPress dependencies
 */
import { parse, serialize } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import { registerBlock } from '../index';

registerBlock();

const FIXTURES_DIR = path.join( __dirname, '..', '..', 'tests', 'fixtures' );
const SRC = 'https://example.com/wp-content/uploads/duck.glb';

function readFixture( name ) {
	return fs.readFileSync(
		path.join( FIXTURES_DIR, 'migration', name ),
		'utf8'
	);
}

describe( 'Model Viewer migration from 1.0.0 static markup', () => {
	it.each( [
		[ '1.0.0-default.html', { src: SRC, alt: '', autoRotate: false } ],
		[
			'1.0.0-sized-rotate-camera-alt.html',
			{
				src: SRC,
				alt: 'A yellow rubber duck',
				autoRotate: true,
				width: 400,
				widthUnit: 'px',
				height: 300,
				heightUnit: 'px',
				cameraOrbit: '45deg 60deg 5m',
				fieldOfView: 30,
			},
		],
		[
			'1.0.0-wide-percent.html',
			{
				src: SRC,
				alt: '',
				autoRotate: false,
				align: 'wide',
				width: 80,
				widthUnit: '%',
				height: 400,
				heightUnit: 'px',
			},
		],
	] )( 'migrates "%s" without losing attributes', ( fixture, expected ) => {
		const [ block ] = parse( readFixture( fixture ) );

		expect( block.name ).toBe( 'a8c/model-viewer' );
		expect( block.isValid ).toBe( true );
		expect( block.attributes ).toEqual( expected );

		// Logged by core when a deprecation upgrades a block.
		expect( console ).toHaveInformed();
	} );

	it( 'saves src and alt in the block comment, with no markup', () => {
		const [ block ] = parse(
			readFixture( '1.0.0-sized-rotate-camera-alt.html' )
		);

		expect( console ).toHaveInformed();
		expect( serialize( block ) ).toBe(
			`<!-- wp:a8c/model-viewer {"src":"${ SRC }","alt":"A yellow rubber duck","autoRotate":true,"width":400,"widthUnit":"px","height":300,"heightUnit":"px","cameraOrbit":"45deg 60deg 5m","fieldOfView":30} /-->`
		);
	} );
} );
