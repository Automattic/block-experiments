<?php
/**
 * 3D Model Viewer block.
 */

namespace Automattic\A8c\Plugins\Blocks\ModelViewer;


/**
 * Register the blocks.
 */
function create_block_3d_model_block_block_init() {

	register_block_type( 'a8c/model-viewer', [
		'script' => 'google-model-viewer',
		'editor_script' => 'block-experiments',
		'style' => 'block-experiments',
		'editor_style' => 'block-experiments-editor',
	] );

	wp_register_script(
		'google-model-viewer',
		plugins_url( 'model-viewer.min.js', __FILE__ ),
		[ 'wp-dom-ready' ],
		filemtime( plugin_dir_path( __FILE__ ) . 'model-viewer.min.js' ),
		true,
	);

	wp_set_script_translations( 'block-experiments', 'model-viewer' );
}
add_action( 'init', '\Automattic\A8c\Plugins\Blocks\ModelViewer\create_block_3d_model_block_block_init' );


/**
 * Model file extensions this block accepts, and their registered MIME types.
 */
const MODEL_MIME_TYPES = [
	'glb'  => 'model/gltf-binary',
	'gltf' => 'model/gltf+json',
];

function allow_media_uploads( array $types ): array {
	return array_merge( $types, MODEL_MIME_TYPES );
}

/**
 * Validate model uploads by their contents.
 *
 * fileinfo reports these files differently depending on the libmagic version
 * (model/gltf-binary, application/octet-stream, application/json or text/plain),
 * so core's real MIME check rejects valid files. Check the contents directly.
 *
 * @param array      $data     Values for the extension, MIME type, and corrected filename.
 * @param string     $file     Full path to the uploaded file.
 * @param string     $filename The name of the file.
 * @param array|null $mimes    Allowed MIME types keyed by extension, or null for the defaults.
 * @return array
 */
function check_model_filetype( $data, $file, $filename, $mimes ) {
	$ext = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );

	if ( ! isset( MODEL_MIME_TYPES[ $ext ] ) ) {
		return $data;
	}

	// Respect callers that pass a narrower allow-list.
	$filetype = wp_check_filetype( $filename, $mimes );

	if ( $filetype['ext'] !== $ext ) {
		return $data;
	}

	$is_valid = 'glb' === $ext ? is_glb_file( $file ) : is_gltf_file( $file );

	if ( ! $is_valid ) {
		return [
			'ext'             => false,
			'type'            => false,
			'proper_filename' => false,
		];
	}

	return [
		'ext'             => $ext,
		'type'            => $filetype['type'],
		'proper_filename' => false,
	];
}

/**
 * Whether a file starts with a glTF 2.0 binary header.
 */
function is_glb_file( string $file ): bool {
	$header = file_get_contents( $file, false, null, 0, 12 );

	if ( false === $header || 12 !== strlen( $header ) ) {
		return false;
	}

	$fields = unpack( 'a4magic/Vversion', $header );

	return 'glTF' === $fields['magic'] && 2 === $fields['version'];
}

/**
 * Whether a file is glTF 2.0 JSON.
 */
function is_gltf_file( string $file ): bool {
	$contents = file_get_contents( $file );

	if ( false === $contents ) {
		return false;
	}

	$json = json_decode( $contents, true );

	return is_array( $json )
		&& isset( $json['asset']['version'] )
		&& is_string( $json['asset']['version'] )
		&& str_starts_with( $json['asset']['version'], '2.' );
}

function add_script_type_attribute($tag, $handle, $src) {
	if ( 'google-model-viewer' !== $handle ) {
		return $tag;
	}

	$dom = new \DOMDocument();
	$dom->loadHTML( $tag );

	/** @var \DOMElement $script */
	$script = $dom->getElementsByTagName( 'script' )[0];
	$script->removeAttribute( 'async' );
	$script->removeAttribute( 'defer' );
	$script->setAttribute( 'type', 'module' );

	return $dom->saveHTML( $script );
}

add_filter( 'script_loader_tag', '\Automattic\A8c\Plugins\Blocks\ModelViewer\add_script_type_attribute' , 10, 3 );
add_filter( 'upload_mimes', '\Automattic\A8c\Plugins\Blocks\ModelViewer\allow_media_uploads', 10, 1 );
add_filter( 'wp_check_filetype_and_ext', '\Automattic\A8c\Plugins\Blocks\ModelViewer\check_model_filetype', 10, 4 );
