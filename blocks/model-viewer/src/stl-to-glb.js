/**
 * Whether a file is an STL model, judged by its extension.
 *
 * Browsers don't agree on a MIME type for STL, and often report none.
 *
 * @param {File} file File to check.
 * @return {boolean} Whether the file is an STL model.
 */
export function isStlFile( file ) {
	return /\.stl$/i.test( file?.name ?? '' );
}

/**
 * Convert an STL model to a binary glTF (GLB) file that model-viewer can show.
 *
 * The converter and three.js load on first use, to keep them out of the editor bundle.
 *
 * @param {File} file STL file, ASCII or binary.
 * @return {Promise<File>} GLB file with the same base name.
 */
export async function convertStlToGlb( file ) {
	const { default: convert } = await import(
		/* webpackChunkName: "model-viewer-stl" */ './stl-converter'
	);

	return convert( file );
}
