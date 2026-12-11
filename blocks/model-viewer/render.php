<?php
/**
 * Render the 3D Model Viewer block.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block markup. Empty, except for blocks saved by version 1.0.0.
 * @var WP_Block $block      Block instance.
 */

namespace Automattic\A8c\Plugins\Blocks\ModelViewer;

$model_viewer_src = $attributes['src'] ?? '';
$model_viewer_alt = $attributes['alt'] ?? '';

// Blocks saved by 1.0.0 kept src and alt in their <model-viewer> markup rather than in the
// block comment. Read them from there until the post is saved again in the editor.
if ( '' === $model_viewer_src && '' !== $content ) {
	$legacy_markup = new \WP_HTML_Tag_Processor( $content );

	if ( $legacy_markup->next_tag( 'model-viewer' ) ) {
		$model_viewer_src = (string) $legacy_markup->get_attribute( 'src' );
		$model_viewer_alt = (string) $legacy_markup->get_attribute( 'alt' );
	}
}

$model_viewer_src = esc_url( $model_viewer_src, [ 'http', 'https' ] );

if ( '' === $model_viewer_src ) {
	return;
}

$model_viewer_style = sprintf(
	'height:%s;width:%s',
	get_dimension( $attributes['height'] ?? null, $attributes['heightUnit'] ?? null, '240px' ),
	get_dimension( $attributes['width'] ?? null, $attributes['widthUnit'] ?? null, '100%' )
);

$model_viewer = new \WP_HTML_Tag_Processor(
	'<model-viewer class="wp-block-a8c-model-viewer__component" ar ar-modes="webxr scene-viewer quick-look" shadow-intensity="1" camera-controls></model-viewer>'
);
$model_viewer->next_tag();
$model_viewer->set_attribute( 'src', $model_viewer_src );
$model_viewer->set_attribute( 'alt', $model_viewer_alt );
$model_viewer->set_attribute( 'style', $model_viewer_style );

$camera_orbit = $attributes['cameraOrbit'] ?? '';

// model-viewer writes the orbit as three numbers with units, such as "0.5rad 1.2rad 4m".
if ( is_string( $camera_orbit ) && preg_match( '/^(?:\s*-?[\d.]+(?:e[-+]?\d+)?[a-z%]*){1,3}\s*$/i', $camera_orbit ) ) {
	$model_viewer->set_attribute( 'camera-orbit', trim( $camera_orbit ) );
}

if ( isset( $attributes['fieldOfView'] ) && is_numeric( $attributes['fieldOfView'] ) ) {
	$model_viewer->set_attribute( 'field-of-view', (float) $attributes['fieldOfView'] . 'deg' );
}

if ( ! empty( $attributes['autoRotate'] ) ) {
	$model_viewer->set_attribute( 'auto-rotate', true );
	wp_enqueue_script( 'a8c-model-viewer-reduced-motion' );
}

printf(
	'<figure %s>%s</figure>',
	get_block_wrapper_attributes(), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core.
	$model_viewer->get_updated_html() // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Attributes escaped by WP_HTML_Tag_Processor.
);
