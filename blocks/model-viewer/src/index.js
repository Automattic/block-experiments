/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import metadata from '../block.json';
import { icon } from './icon';
import Edit from './edit';
import deprecated from './deprecated';

export const registerBlock = () => {
	registerBlockType( metadata, {
		icon,
		edit: ( props ) => <Edit { ...props } />,
		// Rendered on the server by render.php.
		save: () => null,
		deprecated,
	} );
};
