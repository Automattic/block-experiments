/**
 * WordPress dependencies
 */
import { __, isRTL } from '@wordpress/i18n';
import {
	BaseControl,
	ExternalLink,
	PanelBody,
	Placeholder,
	ResizableBox,
	Spinner,
	TextareaControl,
	ToggleControl,
	Flex,
	FlexItem,
	withNotices,
	__experimentalParseQuantityAndUnitFromRawValue as parseQuantityAndUnitFromRawValue,
	__experimentalUseCustomUnits as useCustomUnits,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';
import { useReducedMotion, useInstanceId } from '@wordpress/compose';
import {
	BlockControls,
	BlockIcon,
	InspectorControls,
	MediaPlaceholder,
	MediaReplaceFlow,
	useBlockProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { icon } from './icon';
import { convertStlToGlb, isStlFile } from './stl-to-glb';
import {
	PC_WIDTH_DEFAULT,
	PX_WIDTH_DEFAULT,
	PC_HEIGHT_DEFAULT,
	PX_HEIGHT_DEFAULT,
	MIN_WIDTH,
	MIN_WIDTH_UNIT,
	MIN_HEIGHT,
	MIN_HEIGHT_UNIT,
	DEFAULT_HEIGHT,
	DEFAULT_WIDTH,
	ALLOWED_MEDIA_TYPES,
	ACCEPTED_FILE_TYPES,
} from './utils.js';

/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/developers/block-api/block-edit-save/#edit
 *
 * @return {WPElement} Element to render.
 */
export function Edit( {
	attributes,
	setAttributes,
	isSelected,
	noticeUI,
	noticeOperations,
	toggleSelection,
} ) {
	const {
		id,
		src,
		alt,
		width,
		height,
		autoRotate,
		cameraOrbit,
		fieldOfView,
		widthUnit,
		heightUnit,
		align,
	} = attributes;
	const modelViewerRef = useRef( null );

	const [ initialCameraOrbit ] = useState( cameraOrbit );
	const [ initialFieldOfView ] = useState( fieldOfView );
	const [ isConverting, setIsConverting ] = useState( false );
	const mediaUpload = useSelect(
		( select ) => select( blockEditorStore ).getSettings().mediaUpload,
		[]
	);

	// The viewer only mounts once there is a src, so re-run when it changes.
	useEffect( () => {
		const modelViewer = modelViewerRef.current;

		if ( ! modelViewer ) {
			return;
		}

		function onCameraChange( event ) {
			if ( 'user-interaction' === event.detail.source ) {
				const newFieldOfView = event.currentTarget.getFieldOfView();
				const cameraOrbitString = event.currentTarget
					.getCameraOrbit()
					.toString();

				setAttributes( {
					cameraOrbit: cameraOrbitString,
					fieldOfView: newFieldOfView,
				} );
			}
		}

		modelViewer.addEventListener( 'camera-change', onCameraChange );

		return () => {
			modelViewer.removeEventListener( 'camera-change', onCameraChange );
		};
	}, [ src ] );

	function onSelectModel( media ) {
		// Files that need converting before upload arrive here as a FileList or array.
		if ( media && ! media.url && media.length ) {
			uploadModel( media[ 0 ] );
			return;
		}

		if ( ! media || ! media.url ) {
			setAttributes( {
				id: undefined,
				src: undefined,
				width: undefined,
				height: undefined,
			} );
			return;
		}

		setAttributes( {
			src: media.url,
			id: media.id,
		} );
	}

	async function uploadModel( file ) {
		let model = file;

		if ( isStlFile( file ) ) {
			setIsConverting( true );

			try {
				model = await convertStlToGlb( file );
			} catch ( error ) {
				onUploadError( error.message );
				return;
			} finally {
				setIsConverting( false );
			}
		}

		mediaUpload( {
			allowedTypes: ALLOWED_MEDIA_TYPES,
			filesList: [ model ],
			onFileChange: ( [ media ] ) => onSelectModel( media ),
			onError: onUploadError,
		} );
	}

	function onSelectURL( newSrc ) {
		if ( newSrc !== src ) {
			setAttributes( { src: newSrc, id: undefined } );
		}
	}

	function onUploadError( message ) {
		// Drop the temporary blob preview so the placeholder, and its notice, show again.
		setAttributes( { id: undefined, src: undefined } );
		noticeOperations.removeAllNotices();
		noticeOperations.createErrorNotice( message );
	}

	function updateAlt( newAlt ) {
		setAttributes( { alt: newAlt } );
	}

	function toggleAutoRotate( newAutoRotate ) {
		setAttributes( { autoRotate: newAutoRotate } );
	}

	function onResizeStart( event, direction, elt ) {
		if ( direction === 'left' || direction === 'right' ) {
			setAttributes( {
				width: parseInt( elt.offsetWidth, 10 ),
				widthUnit: 'px',
			} );
		} else if ( direction === 'top' || direction === 'bottom' ) {
			setAttributes( {
				height: parseInt( elt.offsetHeight, 10 ),
				heightUnit: 'px',
			} );
		}
		toggleSelection( false );
	}

	function onResizeStop( event, direction, elt, delta ) {
		if ( direction === 'left' || direction === 'right' ) {
			setAttributes( {
				width: parseInt( width + delta.width, 10 ),
			} );
		} else if ( direction === 'top' || direction === 'bottom' ) {
			setAttributes( {
				height: parseInt( height + delta.height, 10 ),
			} );
		}
		toggleSelection( true );
	}

	function onDimensionChange( dimension, value ) {
		// Save the unit with the number. Blocks migrated from 1.0.0 may have none yet.
		const [ quantity, unit = attributes[ `${ dimension }Unit` ] ?? 'px' ] =
			parseQuantityAndUnitFromRawValue( value );

		setAttributes( {
			[ dimension ]: unit === '%' && quantity > 100 ? 100 : quantity,
			[ `${ dimension }Unit` ]: unit,
		} );
	}

	function onDimensionUnitChange( dimension, pcDefault, pxDefault, value ) {
		setAttributes( {
			[ dimension ]: '%' === value ? pcDefault : pxDefault,
			[ `${ dimension }Unit` ]: value,
		} );
	}

	const isReducedMotion = useReducedMotion();

	const widthUnits = useCustomUnits( {
		availableUnits: [ '%', 'px' ],
		defaultValues: { '%': PC_WIDTH_DEFAULT, px: PX_WIDTH_DEFAULT },
	} );
	const heightUnits = useCustomUnits( {
		availableUnits: [ '%', 'px' ],
		defaultValues: { '%': PC_HEIGHT_DEFAULT, px: PX_HEIGHT_DEFAULT },
	} );

	const unitControlWidthInstanceId = useInstanceId( UnitControl );
	const unitControlWidthInputId = `wp-block-a8c-model-viewer-width-${ unitControlWidthInstanceId }`;
	const unitControlHeightInstanceId = useInstanceId( UnitControl );
	const unitControlHeightInputId = `wp-block-a8c-model-viewer-height-${ unitControlHeightInstanceId }`;

	const blockProps = useBlockProps( {
		className: 'wp-block-a8c-model-viewer',
	} );

	if ( isConverting ) {
		return (
			<div { ...blockProps }>
				<Placeholder
					icon={ <BlockIcon icon={ icon } /> }
					label={ __( '3D Model', 'a8c-3d-model-viewer' ) }
				>
					<Spinner />
					{ __( 'Converting STL model…', 'a8c-3d-model-viewer' ) }
				</Placeholder>
			</div>
		);
	}

	if ( ! src ) {
		return (
			<div { ...blockProps }>
				<MediaPlaceholder
					icon={ <BlockIcon icon={ icon } /> }
					onSelect={ onSelectModel }
					onSelectURL={ onSelectURL }
					accept={ ACCEPTED_FILE_TYPES }
					allowedTypes={ ALLOWED_MEDIA_TYPES }
					// STL files come back through onSelect, to be converted first.
					handleUpload={ ( files ) =>
						! Array.from( files ).some( isStlFile )
					}
					value={ attributes }
					notices={ noticeUI }
					onError={ onUploadError }
					labels={ {
						title: __( '3D Model', 'a8c-3d-model-viewer' ),
						instructions: __(
							'Show interactive 3D models. Add .glb, .gltf or .stl files.',
							'a8c-3d-model-viewer'
						),
					} }
				/>
			</div>
		);
	}

	let showRightHandle =
		! align ||
		align === 'center' ||
		( isRTL() ? align === 'right' : align === 'left' );
	let showLeftHandle =
		align === 'center' ||
		( isRTL() ? align === 'left' : align === 'right' );

	// React stringifies custom properties, so use object destructuring to disable auto-rotate.
	// See https://github.com/facebook/react/issues/9230
	// Gutenberg won't save the value when true is a boolean.
	const autoRotateAttr =
		autoRotate && ! isReducedMotion ? { 'auto-rotate': 'true' } : {};

	return (
		<>
			<BlockControls group="other">
				<MediaReplaceFlow
					mediaId={ id }
					mediaURL={ src }
					accept={ ACCEPTED_FILE_TYPES }
					allowedTypes={ ALLOWED_MEDIA_TYPES }
					// Uploads go through uploadModel, which converts STL files first.
					handleUpload={ false }
					onSelect={ onSelectModel }
					onSelectURL={ onSelectURL }
					onError={ onUploadError }
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'a8c-3d-model-viewer' ) }>
					<BaseControl>
						<Flex>
							<FlexItem>
								<BaseControl
									label={ __(
										'Width',
										'a8c-3d-model-viewer'
									) }
									id={ unitControlWidthInputId }
								>
									<UnitControl
										id={ unitControlWidthInputId }
										min={ `${ MIN_WIDTH }${ MIN_WIDTH_UNIT }` }
										onChange={ ( newWidth ) =>
											onDimensionChange(
												'width',
												newWidth
											)
										}
										onUnitChange={ ( newUnit ) =>
											onDimensionUnitChange(
												'width',
												PC_WIDTH_DEFAULT,
												PX_WIDTH_DEFAULT,
												newUnit
											)
										}
										value={ `${ width }${ widthUnit }` }
										units={ widthUnits }
									/>
								</BaseControl>
							</FlexItem>
							<FlexItem>
								<BaseControl
									label={ __(
										'Height',
										'a8c-3d-model-viewer'
									) }
									id={ unitControlHeightInputId }
								>
									<UnitControl
										id={ unitControlHeightInputId }
										min={ `${ MIN_HEIGHT }${ MIN_HEIGHT_UNIT }` }
										onChange={ ( newHeight ) =>
											onDimensionChange(
												'height',
												newHeight
											)
										}
										onUnitChange={ ( newUnit ) =>
											onDimensionUnitChange(
												'height',
												PC_HEIGHT_DEFAULT,
												PX_HEIGHT_DEFAULT,
												newUnit
											)
										}
										value={ `${ height }${ heightUnit }` }
										units={ heightUnits }
									/>
								</BaseControl>
							</FlexItem>
						</Flex>
					</BaseControl>

					<ToggleControl
						label={ __( 'Auto rotate', 'a8c-3d-model-viewer' ) }
						onChange={ toggleAutoRotate }
						checked={ autoRotate }
						help={
							autoRotate &&
							__(
								'Rotation will always be disabled for users that prefer reduced motion.',
								'a8c-3d-model-viewer'
							)
						}
					/>

					<TextareaControl
						label={ __(
							'Alternative text',
							'a8c-3d-model-viewer'
						) }
						value={ alt }
						onChange={ updateAlt }
						help={
							<>
								<ExternalLink href="https://www.w3.org/WAI/tutorials/images/decision-tree">
									{ __(
										'Describe the 3D model.',
										'a8c-3d-model-viewer'
									) }
								</ExternalLink>
								<br />
								{ __(
									'Leave empty if decorative.',
									'a8c-3d-model-viewer'
								) }
							</>
						}
					/>
				</PanelBody>
			</InspectorControls>
			<figure { ...blockProps }>
				<ResizableBox
					size={ {
						height:
							height && heightUnit
								? `${ height }${ heightUnit }`
								: DEFAULT_HEIGHT,
						width:
							width && widthUnit
								? `${ width }${ widthUnit }`
								: DEFAULT_WIDTH,
					} }
					showHandle={ isSelected }
					enable={ {
						top: false,
						right: showRightHandle,
						bottom: true,
						left: showLeftHandle,
					} }
					onResizeStart={ onResizeStart }
					onResizeStop={ onResizeStop }
				>
					<model-viewer
						class="wp-block-a8c-model-viewer__component"
						ref={ modelViewerRef }
						alt={ alt }
						src={ src }
						camera-orbit={ initialCameraOrbit }
						field-of-view={ `${ initialFieldOfView }deg` }
						ar
						ar-modes="webxr scene-viewer quick-look"
						seamless-poster
						shadow-intensity="1"
						camera-controls
						enable-pan
						{ ...autoRotateAttr }
					></model-viewer>
				</ResizableBox>
			</figure>
		</>
	);
}

export default withNotices( Edit );
