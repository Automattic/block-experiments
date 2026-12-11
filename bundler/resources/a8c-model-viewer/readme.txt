=== A8C 3D Model Viewer Block ===
Contributors: automattic
Stable tag: 1.1.0
Tested up to: 7.2
Requires at least: 6.3
Requires PHP: 7.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Tags: block, model, 3d, stl, ar

Show interactive 3D models in a block. Add .glb, .gltf or .stl files.

== Description ==

Add a 3D model to any post or page. Visitors can rotate, zoom and pan it, and view it in their own space with augmented reality (AR) on supported phones and tablets.

* Upload .glb or .gltf files, or add a model by URL.
* Upload .stl files from 3D printing and CAD tools. They are converted to .glb in your browser before uploading, so they get the same viewer and AR support. STL files have no units, so they are assumed to be in millimetres.
* Set the width and height, the starting camera angle and zoom (move the model in the editor to save them), auto-rotation and alternative text.
* The viewer only loads on pages that contain the block.

A .gltf file must have its buffers and textures embedded. A .gltf that refers to separate .bin or image files can't be shown from the Media Library, which stores each file on its own; use .glb instead.

The viewer is [&lt;model-viewer&gt;](https://modelviewer.dev/) by Google, included in the plugin.

## Source and Support

You can follow development, file an issue, suggest features, and view the source at the Github repo: <a href="https://github.com/Automattic/block-experiments">https://github.com/Automattic/block-experiments</a>

== External services ==

The plugin includes &lt;model-viewer&gt;, which connects to outside services in these cases only. Models converted from STL use none of them.

* Models compressed with Draco, or with KTX2/Basis textures: the visitor's browser downloads the decoder from Google's `www.gstatic.com`. No data about the visitor or the site is sent beyond a normal file request. [Google privacy policy](https://policies.google.com/privacy), [terms](https://policies.google.com/terms).
* Models with Lottie animated textures: the visitor's browser downloads the Lottie loader from `cdn.jsdelivr.net`. [jsDelivr privacy policy](https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net).
* Augmented reality on Android: when a visitor taps the AR button, the model's URL is passed to Google's Scene Viewer app, which downloads the model. [Google privacy policy](https://policies.google.com/privacy), [terms](https://policies.google.com/terms).

== Screenshots ==

== Changelog ==

= 1.1.0 - 11th December 2026 =
* Add STL support. STL files are converted to .glb in the editor before uploading.
* Update &lt;model-viewer&gt; from 1.11.1 to 4.4.0.
* Render the block on the server. Existing blocks keep working and are updated the next time they are edited.
* Fix the block being removed when saved by users who can't post unfiltered HTML, such as Authors and Contributors.
* Fix .glb uploads being rejected by recent PHP versions, and check that uploaded .glb and .gltf files are real models.
* Fix the saved zoom (field of view) not showing to visitors.
* Fix camera position not saving for models added after the block was inserted.
* Fix auto-rotation not stopping on the site for visitors who prefer reduced motion, as it already did in the editor.
* Fix width and height typed in the block settings not being applied, and keep the viewer within its column.
* Fix upload errors not being shown, and percentage sizes going above 100%.
* Only load the viewer on pages with the block, instead of every page in classic themes.
* Stop overriding the site's maximum upload size.
* Use block API version 3, with block.json.

= 1.0.0 - 26th April 2022 =
* Initial release
