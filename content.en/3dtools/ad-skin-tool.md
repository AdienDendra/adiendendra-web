+++
title = "AD Skin Tool"
translationKey = "ad-skin-tool"
summary = "Skin weight editing by region, viewport inspection, and previews for Mirror and Transfer in Autodesk Maya."
description = "AD Skin Tool for Maya 2023 to 2027. Bind, flood, smooth, inspect, mirror, and transfer skin weights with controls for specific regions and previews."
date = 2026-08-14T21:09:27+10:00
lastmod = 2026-12-13T21:00:50+11:00

featured = true
resource_type = "maya-tool"
resource_label = "Maya Tool"
access = "commercial"
access_label = "Commercial"
compatibility = "Maya 2023 to 2027"
preview_label = "AD"
weight = 1

hideMeta = false
comments = false
showToc = false
ShowReadingTime = false
ShowPostNavLinks = false
+++

AD Skin Tool brings skin weight editing, influence management, and weight inspection into a single Autodesk Maya workflow. Flood using joint regions, smoothing on selected components, and viewport visualisation support blocking and refinement. Mirror and Transfer also provide previews for their respective operations.

<div class="product-actions">
  <a class="product-download-button" href="#compatibility-and-downloads">Download AD Skin Tool</a>
  <a class="product-download-button product-download-button--secondary" href="#product-demo">Watch the Demo</a>
</div>

## Product Demo

The short demo introduces the main skin weight workflows in Maya. The individual operations are also covered in the [AD Skin Tool documentation](/en/documentation/ad-skin-tool-tutorial/).

<div class="product-demo-frame">
  <iframe
    src="https://www.youtube-nocookie.com/embed/YW-Ko5yevRg"
    title="AD Skin Tool workflow demo"
    loading="lazy"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen>
  </iframe>
</div>

[Watch the demo on YouTube](https://www.youtube.com/watch?v=YW-Ko5yevRg)

## Key Workflows

- **Regional Flood:** Recalculate regions owned by selected bind influences. Component selection and Maya Soft Selection define the affected scope, with Blend and Iterations controlling the result.
- **Smooth:** Smooth skin weights on selected components or across the entire mesh without changing the weights of locked influences, while taking Soft Selection falloff into account.
- **Bind and Add Influence:** Bind geometry and add influences to an existing skinCluster directly from AD Skin Tool.
- **Skin Weight Visual:** View weight distribution directly in the Maya viewport without changing the stored skin weights. The visualisation is temporary.
- **Mirror on posed meshes:** Inspect vertex pairing through the preview before saving the pairing for mirroring. The saved pairing can be reused when the character is posed without returning it to the bind pose.
- **Transfer with Preview:** Register a source surface with existing skin weights and a target mesh. Artists can inspect the correspondence through the preview before applying weights to selected components or the entire mesh, where supported.

### Workflow previews

These examples use the same GIF demonstrations found in the full documentation.

<div class="product-workflow-grid">
  <figure class="product-workflow-card">
    <img src="/images/documentation/ad-skin-tool/05-flood.gif" alt="AD Skin Tool Flood operation using selected bind influences and mesh components in Maya" loading="lazy" decoding="async">
    <figcaption><strong>Regional Flood</strong><span>Block or refine weights within the selected component scope.</span></figcaption>
  </figure>
  <figure class="product-workflow-card">
    <img src="/images/documentation/ad-skin-tool/07-skin-weight-visual.gif" alt="Skin Weight Visual displaying skin weight distribution in the Maya viewport" loading="lazy" decoding="async">
    <figcaption><strong>Skin Weight Visual</strong><span>Inspect the current weight distribution directly in the viewport.</span></figcaption>
  </figure>
</div>

More demonstrations of [Mirror, Transfer, and Smooth](/en/documentation/ad-skin-tool-tutorial/) are available in the tutorial.

## Pricing, Trial, and Licence

AD Skin Tool is available for permanent use for **US$25**, with a single payment. The licence is intended for individual use and can be activated on up to two personal devices. There is no subscription fee, and future major versions may be sold separately.

To give artists a fair chance to try the tool, I offer a trial of **48 hours** so they can explore all features before deciding whether to buy. The trial does not start automatically when Maya or AD Skin Tool is opened. The trial period of 48 hours only begins when you select **Start 48-Hour Trial** in the **License** window.

An internet connection is required to validate the trial when starting it and again when Maya is opened in a new session. Once validation succeeds, you can continue working offline within that Maya session until the trial ends.

You can purchase a licence by selecting **Buy License**, which opens the Freemius checkout page. If a promotion is still available, its details will be displayed in the **License** window.

## Compatibility and Downloads

Select the package matching the Maya version, operating system, and processor architecture. Each ZIP is built for a specific Maya version and platform.

| Operating system | Architecture | Maya 2023 | Maya 2024 | Maya 2025 | Maya 2026 | Maya 2027 |
|---|---|---|---|---|---|---|
| Windows | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-windows-x86_64.zip) |
| Linux | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-linux-x86_64.zip) |
| macOS | Intel | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-x86_64.zip) |
| macOS | Apple Silicon | Not available | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-arm64.zip) |

The macOS Apple Silicon build is available for Maya 2024 onwards. Maya 2023 is not listed for Apple Silicon.

## Installation and Activation

1. Download the ZIP that matches the Maya installation and follow its included installation instructions.
2. Open AD Skin Tool in Maya, then open the **License** window.
3. Select **Start 48-Hour Trial** to begin the trial, or use **Buy License** and **Activate License** for a purchased licence.

Freemius sends the licence key to the email address used at checkout. The [License Guide](/en/documentation/ad-skin-tool-license/) covers activation, device deactivation, validation, offline access, and troubleshooting.

## Online Validation and Offline Access

I understand that artists do not always work with a stable internet connection. That is why AD Skin Tool does not require a constant internet connection when using a paid licence. However, online licence validation is still required every seven days. Each successful validation provides offline access for up to 30 days.

If the computer cannot connect to the server before the period of 30 days ends, online validation is required before you can use the AD Skin Tool features again. The end of the offline access period does not mean that the licence has expired, as the licence you purchased is perpetual.

## Common Questions

**Does the trial start automatically?**

No. The trial of 48 hours begins only after **Start 48-Hour Trial** is selected in the **License** window.

**Is a permanent internet connection required?**

No. A valid paid licence supports offline use within the current offline access period of 30 days. Reconnecting allows the next online validation to refresh that period.

**Can the licence be moved to another computer?**

Yes. Deactivate an unused computer to free one of the two device slots, then activate the new computer using the same licence key. The [License Guide](/en/documentation/ad-skin-tool-license/) explains the process.

## Help and Purchase Terms

If you encounter any issues with installation, licence activation, or using AD Skin Tool, feel free to contact me at [hello@adiendendra.com](mailto:hello@adiendendra.com).

I recommend trying the tool before purchasing to make sure it is compatible with your setup and fits your workflow.

All purchase transactions are handled by Freemius as the Merchant of Record. Information about taxes, the final payment amount, and refund terms is available at checkout. Purchases are final, subject to the checkout terms and applicable consumer rights.

---

Autodesk and Maya are registered trademarks or trademarks of Autodesk, Inc., and/or its subsidiaries and affiliates in the United States and other countries. AD Skin Tool and Adien Dendra are not affiliated with, sponsored, endorsed, or approved by Autodesk.
