+++
title = "AD Skin Tool"
translationKey = "ad-skin-tool"
summary = "Skin weight editing by region, viewport inspection, and previews for Mirror and Transfer in Autodesk Maya."
description = "AD Skin Tool for Maya 2023 to 2027. Bind, flood, smooth, inspect, mirror, and transfer skin weights with controls for specific regions and previews."
date = 2026-08-14T21:09:27+10:00
lastmod = 2026-12-19T17:36:43+11:00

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

AD Skin Tool brings skin weight editing, influence management, and weight visualisation into a single workflow in Autodesk Maya. Region-based Flood, component smoothing, and viewport weight visualisation help artists with blocking and refinement. Mirror and Transfer also include previews to inspect pairing and correspondence before proceeding.

<div class="product-actions">
  <a class="product-download-button" href="#compatibility-and-downloads">Download AD Skin Tool</a>
  <a class="product-download-button product-download-button--secondary" href="#product-demo">Watch the Demo</a>
</div>

## Product Demo

This demo series covers the main AD Skin Tool workflows in Maya. Each operation is explained in more detail in the [AD Skin Tool documentation](/en/documentation/ad-skin-tool-tutorial/).

### Part 1: Mesh / Skin Context & Joints / Influences

<div class="product-demo-frame">
  <iframe
    src="https://www.youtube-nocookie.com/embed/QOp-gbWiquk"
    title="AD Skin Tool Demo Part 1: Mesh / Skin Context &amp; Joints / Influences"
    loading="lazy"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen>
  </iframe>
</div>

[Watch Part 1 on YouTube](https://www.youtube.com/watch?v=QOp-gbWiquk)

## Key Workflows

- **Regional Flood:** Recalculate region-based weights for selected bind influences. Component selection and Maya Soft Selection determine the area to be processed, while Blend and Iterations control the smoothing result.
- **Smooth:** Smooth the distribution of skin weights on selected components or across the entire mesh, taking Soft Selection falloff into account without changing the weights of locked influences.
- **Bind and Add Influence:** Bind geometry and add influences to an existing skinCluster directly from AD Skin Tool.
- **Skin Weight Visual:** Display weight distribution directly in the Maya viewport. This visualisation is temporary and does not modify the stored skin weight data.
- **Mirror on posed meshes:** Inspect vertex pairing in the preview before saving it for mirroring. With the pairing saved, artists can mirror skin weights while the character is posed without having to return it to the bind pose.
- **Transfer with Preview:** Specify a source mesh with existing skin weights and a target mesh. Artists can inspect the correspondence in the preview before applying the transfer to selected components or the entire mesh, where supported.

### Workflow Examples

The following examples are also available in the full AD Skin Tool documentation.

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

Examples of how to use [Mirror, Transfer, and Smooth](/en/documentation/ad-skin-tool-tutorial/) can be found in the tutorial.

## Pricing, Trial, and Licence

AD Skin Tool is available with a perpetual licence for a one-time payment of **US$25**. The licence is intended for individual use and can be activated on up to two personal devices. There is no subscription fee, but future major versions may be sold separately.

I offer a **48-hour** trial so artists can try all the features of AD Skin Tool before deciding whether to buy. The trial does not start automatically when Maya or AD Skin Tool is opened. The 48-hour period only begins when you select **Start 48-Hour Trial** in the **License** window.

An internet connection is required to start the trial and to validate it each time Maya is opened in a new session. Once validation succeeds, you can continue working offline in that Maya session until the trial ends.

You can purchase a licence by selecting **Buy License**, which opens the Freemius checkout page. Any available promotions will be shown in the **License** window.

## Compatibility and Downloads

Select the ZIP package that matches your Maya version, operating system, and processor architecture.

| Operating system | Architecture | Maya 2023 | Maya 2024 | Maya 2025 | Maya 2026 | Maya 2027 |
|---|---|---|---|---|---|---|
| Windows | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-windows-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-windows-x86_64.zip) |
| Linux | x86-64 | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-linux-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-linux-x86_64.zip) |
| macOS | Intel | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2023-cp39-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-x86_64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-x86_64.zip) |
| macOS | Apple Silicon | Not available | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2024-cp310-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2025-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2026-cp311-macos-arm64.zip) | [ZIP](https://github.com/AdienDendra/ad-skin-tool-downloads/releases/download/v1.0.0/ad-skin-tool-native-maya2027-cp313-macos-arm64.zip) |

The macOS build for Apple Silicon is available from Maya 2024 onward and is not available for Maya 2023.

## Installation and Activation

1. Download the ZIP package that matches your Maya installation and follow the installation instructions included in the package.
2. Open AD Skin Tool in Maya, then open the **License** window.
3. Select **Start 48-Hour Trial** to begin the trial, **Buy License** to purchase a licence, or **Activate License** to activate a licence you have already purchased.

Freemius sends the licence key to the email address used at checkout. The [License Guide](/en/documentation/ad-skin-tool-license/) covers activation, device deactivation, validation, offline access, and troubleshooting.

## Online Validation and Offline Access

I understand that artists do not always work with a stable internet connection. That is why I made sure artists with a paid licence do not need to stay connected to the internet. However, online licence validation is still required at seven-day intervals. Artists can use AD Skin Tool offline for up to 30 days after activation or the last successful validation.

If your computer cannot connect to the server before the offline access period ends, you will need to validate your licence online before you can use AD Skin Tool's features again. The end of the offline access period does not mean the licence has expired, as the licence you purchased is perpetual.

## Common Questions

**Does the trial start automatically?**

No. The trial of 48 hours begins only after **Start 48-Hour Trial** is selected in the **License** window.

**Is a permanent internet connection required?**

No. You can use AD Skin Tool offline as long as your offline access period remains valid. The 30-day period is renewed each time online validation succeeds.

**Can the licence be moved to another computer?**

Yes. Deactivate the licence on the computer you no longer use to free one of the two device slots, then activate the licence on the new computer using the same licence key. Full instructions are available in the [License Guide](/en/documentation/ad-skin-tool-license/).

## Help and Purchase Terms

If you encounter any issues with installation, licence activation, or using AD Skin Tool, feel free to contact me at [hello@adiendendra.com](mailto:hello@adiendendra.com).

I recommend using the trial to make sure AD Skin Tool is compatible with your setup and fits your workflow before making a purchase.

All purchase transactions are handled by Freemius as the Merchant of Record. Information about taxes, the final payment amount, and refund terms is available at checkout. Purchases are final, subject to the checkout terms and applicable consumer rights.

---

Autodesk and Maya are registered trademarks or trademarks of Autodesk, Inc., and/or its subsidiaries and affiliates in the United States and other countries. AD Skin Tool and Adien Dendra are not affiliated with, sponsored, endorsed, or approved by Autodesk.
