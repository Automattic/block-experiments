/**
 * External dependencies
 */
import { TextDecoder, TextEncoder } from 'util';

/**
 * Internal dependencies
 */
import convertStlToGlb from '../stl-converter';
import { isStlFile } from '../stl-to-glb';

// three.js reads and writes text with these, which jsdom doesn't provide.
global.TextEncoder = global.TextEncoder || TextEncoder;
global.TextDecoder = global.TextDecoder || TextDecoder;

// A 10 × 10 × 20 mm box, Z-up as CAD tools export it, as 12 triangles.
const BOX_TRIANGLES = ( () => {
	const [ x, y, z ] = [ 10, 10, 20 ];
	const quads = [
		[
			[ 0, 0, 0 ],
			[ x, 0, 0 ],
			[ x, y, 0 ],
			[ 0, y, 0 ],
		],
		[
			[ 0, 0, z ],
			[ 0, y, z ],
			[ x, y, z ],
			[ x, 0, z ],
		],
		[
			[ 0, 0, 0 ],
			[ 0, 0, z ],
			[ x, 0, z ],
			[ x, 0, 0 ],
		],
		[
			[ 0, y, 0 ],
			[ x, y, 0 ],
			[ x, y, z ],
			[ 0, y, z ],
		],
		[
			[ 0, 0, 0 ],
			[ 0, y, 0 ],
			[ 0, y, z ],
			[ 0, 0, z ],
		],
		[
			[ x, 0, 0 ],
			[ x, 0, z ],
			[ x, y, z ],
			[ x, y, 0 ],
		],
	];

	return quads.flatMap( ( [ a, b, c, d ] ) => [
		[ a, b, c ],
		[ a, c, d ],
	] );
} )();

function asciiStl( triangles ) {
	const facets = triangles.map(
		( vertices ) =>
			'facet normal 0 0 0\nouter loop\n' +
			vertices.map( ( v ) => `vertex ${ v.join( ' ' ) }\n` ).join( '' ) +
			'endloop\nendfacet\n'
	);

	return new TextEncoder().encode(
		`solid box\n${ facets.join( '' ) }endsolid box\n`
	).buffer;
}

function binaryStl( triangles ) {
	const buffer = new ArrayBuffer( 84 + triangles.length * 50 );
	const view = new DataView( buffer );

	view.setUint32( 80, triangles.length, true );
	triangles.forEach( ( vertices, index ) => {
		// Skip the 12-byte normal, which the converter recomputes.
		let offset = 84 + index * 50 + 12;

		vertices.flat().forEach( ( value ) => {
			view.setFloat32( offset, value, true );
			offset += 4;
		} );
	} );

	return buffer;
}

// jsdom's File has no arrayBuffer(), so pass the converter a File-like object.
function stlFile( name, buffer ) {
	return { name, arrayBuffer: async () => buffer };
}

function readFile( file ) {
	return new Promise( ( resolve ) => {
		const reader = new FileReader();
		reader.onload = () => resolve( reader.result );
		reader.readAsArrayBuffer( file );
	} );
}

async function readGlb( file ) {
	const view = new DataView( await readFile( file ) );
	const jsonLength = view.getUint32( 12, true );
	const json = new TextDecoder().decode(
		new Uint8Array( view.buffer, 20, jsonLength )
	);

	return {
		magic: String.fromCharCode( ...new Uint8Array( view.buffer, 0, 4 ) ),
		version: view.getUint32( 4, true ),
		gltf: JSON.parse( json ),
	};
}

describe( 'isStlFile', () => {
	it( 'matches the .stl extension in any case', () => {
		expect( isStlFile( { name: 'part.stl' } ) ).toBe( true );
		expect( isStlFile( { name: 'PART.STL' } ) ).toBe( true );
		expect( isStlFile( { name: 'part.glb' } ) ).toBe( false );
		expect( isStlFile( { name: 'stl.glb' } ) ).toBe( false );
		expect( isStlFile( undefined ) ).toBe( false );
	} );
} );

describe( 'convertStlToGlb', () => {
	it.each( [
		[ 'ASCII', asciiStl ],
		[ 'binary', binaryStl ],
	] )(
		'converts a %s STL to a Y-up GLB in metres',
		async ( format, build ) => {
			const glb = await convertStlToGlb(
				stlFile( 'Bracket.STL', build( BOX_TRIANGLES ) )
			);

			expect( glb.name ).toBe( 'Bracket.glb' );
			expect( glb.type ).toBe( 'model/gltf-binary' );

			const { magic, version, gltf } = await readGlb( glb );

			expect( magic ).toBe( 'glTF' );
			expect( version ).toBe( 2 );
			expect( gltf.meshes ).toHaveLength( 1 );
			expect( gltf.materials ).toHaveLength( 1 );

			const primitive = gltf.meshes[ 0 ].primitives[ 0 ];
			const position = gltf.accessors[ primitive.attributes.POSITION ];

			// Four vertices per flat face once shared vertices are merged.
			expect( position.count ).toBe( 24 );
			expect( primitive.attributes.NORMAL ).toBeDefined();
			expect( primitive.indices ).toBeDefined();

			// 10 × 10 × 20 mm, Z-up, becomes 0.01 × 0.02 × 0.01 m, Y-up.
			const expectedMin = [ 0, 0, -0.01 ];
			const expectedMax = [ 0.01, 0.02, 0 ];
			position.min.forEach( ( value, axis ) =>
				expect( value ).toBeCloseTo( expectedMin[ axis ], 6 )
			);
			position.max.forEach( ( value, axis ) =>
				expect( value ).toBeCloseTo( expectedMax[ axis ], 6 )
			);
		}
	);

	it.each( [
		[
			'text that is not an STL',
			new TextEncoder().encode( 'hello' ).buffer,
		],
		[ 'an empty file', new ArrayBuffer( 0 ) ],
		[ 'an ASCII STL with no facets', asciiStl( [] ) ],
	] )( 'rejects %s', async ( description, buffer ) => {
		await expect(
			convertStlToGlb( stlFile( 'broken.stl', buffer ) )
		).rejects.toThrow( 'This file could not be read as an STL model.' );
	} );
} );
