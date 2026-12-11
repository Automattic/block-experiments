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
import Save from './save';

export const registerBlock = () => {
	registerBlockType( metadata, {
		icon,
		edit: ( props ) => <Edit { ...props } />,
		save: ( props ) => <Save { ...props } />,
	} );
};
