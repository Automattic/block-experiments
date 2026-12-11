/**
 * Internal dependencies
 */
import Save from './save';

/**
 * Static markup saved by version 1.0.0, before the block rendered on the server.
 *
 * The src and alt attributes were read from the saved <model-viewer> element.
 * Migrating keeps their values, which are then saved in the block comment.
 */
export default {
	attributes: {
		id: {
			type: 'number',
		},
		src: {
			type: 'string',
			source: 'attribute',
			selector: 'model-viewer',
			attribute: 'src',
		},
		alt: {
			type: 'string',
			source: 'attribute',
			selector: 'model-viewer',
			attribute: 'alt',
			default: '',
		},
		autoRotate: {
			type: 'boolean',
			default: false,
		},
		width: {
			type: 'number',
		},
		widthUnit: {
			type: 'string',
		},
		height: {
			type: 'number',
		},
		heightUnit: {
			type: 'string',
		},
		cameraOrbit: {
			type: 'string',
		},
		fieldOfView: {
			type: 'number',
		},
	},
	supports: {
		align: true,
	},
	save: Save,
};
