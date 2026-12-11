/**
 * External dependencies
 */
import { Mesh, MeshStandardMaterial } from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
	mergeVertices,
	toCreasedNormals,
} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

/**
 * Convert an STL model to a binary glTF (GLB) file.
 *
 * STL has no materials, units or orientation, so the model gets a neutral grey
 * material, is scaled from millimetres to metres (glTF's unit, which AR uses
 * for real-world size), and is turned from Z-up, the CAD convention, to glTF's Y-up.
 *
 * @param {File} file STL file, ASCII or binary.
 * @return {Promise<File>} GLB file with the same base name.
 */
export default async function convertStlToGlb( file ) {
	let geometry;

	try {
		geometry = new STLLoader().parse( await file.arrayBuffer() );
	} catch ( error ) {
		geometry = null;
	}

	if ( ! geometry?.getAttribute( 'position' )?.count ) {
		throw new Error(
			__(
				'This file could not be read as an STL model.',
				'a8c-3d-model-viewer'
			)
		);
	}

	// Normals stored in STL files are often missing or wrong, so compute them:
	// smooth across curved surfaces, but sharp at edges steeper than 30 degrees.
	// Then share vertices between triangles, which makes the file smaller.
	geometry = mergeVertices( toCreasedNormals( geometry, Math.PI / 6 ) );

	geometry.scale( 0.001, 0.001, 0.001 );
	geometry.rotateX( -Math.PI / 2 );

	const mesh = new Mesh(
		geometry,
		new MeshStandardMaterial( {
			color: 0x8c8c8c,
			metalness: 0,
			roughness: 0.6,
			// Some binary STL exporters store a colour per triangle.
			vertexColors: geometry.hasAttribute( 'color' ),
		} )
	);
	mesh.name = file.name.replace( /\.stl$/i, '' );

	const glb = await new GLTFExporter().parseAsync( mesh, { binary: true } );

	return new File( [ glb ], `${ mesh.name }.glb`, {
		type: 'model/gltf-binary',
	} );
}
