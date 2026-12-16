---
title: "AD Skin Tool: Documentation & Tutorials"
translationKey: "ad-skin-tool-tutorial"
summary: "A guide to AD Skin Tool workflows in Autodesk Maya."
description: "How to load meshes, manage influences, bind, flood, smooth, visualise, mirror, and transfer skin weights with AD Skin Tool."
date: 2026-09-11T10:00:00+10:00
lastmod: 2026-12-13T22:01:11+11:00
tags: ["maya", "ad-skin-tool", "documentation", "tutorial"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

This guide walks through the controls in AD Skin Tool and explains how each one affects your Maya scene.

For pricing, compatibility, and release availability, visit the [AD Skin Tool product page](/en/3dtools/ad-skin-tool/).

## Install and open the tool

Use the package built for the required Maya version, operating system, and processor architecture. Follow the installation instructions included in the download, as each package targets a specific Maya version and platform.

For the v1.0.0 download, open a Python tab in Maya’s **Script Editor** and run the command from step 5 of the ZIP’s `README.txt`. For packages with an `ad_skin_tool` folder, use:

```python
from ad_skin_tool import launch
launch.show()
```

AD Skin Tool uses a Maya workspace control, so you can dock it within the Maya interface or use it as a floating window. **Tool Help** opens a compact reference and environment diagnostics. **License** opens the trial, activation, and device management window. See the [AD Skin Tool License Guide](/en/documentation/ad-skin-tool-license/) for the complete customer workflow.

## Main workflow

1. Select a polygon mesh or one of its components, then click **Load Mesh**.
2. Add or select the required joints in **Joints / Influences**.
3. Set **Blend** and **Iterations** for the next operation.
4. Use **Bind Skin**, **Add Influence**, **Flood**, or **Smooth** for the loaded mesh.
5. Use the separate **Mirror** and **Transfer** utilities when those workflows are required.
6. Read the status message after every operation. Detailed diagnostics are also printed in Maya's Script Editor.

> Each operation has a different scope based on the Maya selection. Check whether the operation requires a mesh, components, joints, or can run without a selection.

## Mesh / Skin Context

### Load Mesh

Select one polygon mesh, or vertices, edges, or faces belonging to it, then click **Load Mesh**. The loaded mesh remains active in AD Skin Tool even when the Maya selection changes. To work on a different mesh, select it and click **Load Mesh** again.

The panel reports:

- **Skin Cluster:** the skinCluster attached to the loaded mesh, or `<no skinCluster>` when the mesh is unskinned.
- **Loaded Mesh:** the name of the transform currently used by the Bind, Add Influence, Flood, Smooth, and visualisation workflows.
- **Listed Joints:** the number of bind and pending joints currently shown in the influence list.

Loading a skinned mesh automatically populates the list with its existing influences. If the mesh has no skinCluster, the influence list will be empty and you can add the required joints before binding.

{{< collapse title="Load Mesh demonstration" collapse="true">}}
![Load Mesh demonstration](/images/documentation/ad-skin-tool/01-load-mesh.gif)
{{< /collapse >}}

## Joints / Influences

### Bind and pending joints

The list can contain two types of joint:

- A **bind influence** already belongs to the loaded skinCluster and is displayed in green.
- A **pending joint** has been added to the influence list but is not yet registered as an influence in the skinCluster. It is displayed in white.

Select one or more joints in Maya and click **Add Joints To The List**. On an unskinned loaded mesh, these joints become the set used by **Bind Skin**. On a skinned loaded mesh, newly listed joints remain pending until they are selected in the list and processed with **Add Influence**.

Select joints in the Maya scene and click **Select Joints In The List** to find and highlight their corresponding rows. This is useful when working with a long influence list in the tool window.

### Sort, Search, and Pin

- **A to Z** and **Z to A** sort the displayed joint names.
- **Pending Joints** moves pending joints to the top of the list and is available only when pending joints exist.
- **Search** lets you find joints by name without changing the influences in the skinCluster.
- **Pin** keeps only the selected rows visible. Select the required joint rows first, then click the pin icon. Disable Pin to display the joint list using the current Search filter again.
- **Reset** clears the loaded mesh context, joint list, search, pin, and smoothing settings in the tool.

### Lock and context menu actions

Click the lock icon beside a joint to lock or unlock it. Bound influences use the skinCluster's influence lock, while pending joints keep their lock state temporarily in AD Skin Tool.

Right click the joint list for additional actions:

- Lock or unlock selected rows, or the inverse selection.
- Select all pending joints.
- Remove selected, inverse selected, or all pending joints. These removal commands do not remove bind influences.
- Select all vertices with a weight greater than zero for the selected bind influences.
- Select one or all listed joints in the Maya scene.
- Set the selected joint as **Global Owner** or disable the current Global Owner.

**Global Owner** lets you specify which joint owns detached secondary regions after local assignment during Bind, Add Influence, or Flood. You do not need to use Global Owner if the automatic assignment already meets your needs. The active Global Owner appears in yellow and applies only to the loaded mesh.

{{< collapse title="Joint List demonstration" collapse="true">}}
![Joint List demonstration](/images/documentation/ad-skin-tool/02-joint-list.gif)
{{< /collapse >}}

## Blend and Iterations

Blend and Iterations are used in **Bind Skin**, **Add Influence**, **Flood**, and **Smooth**:

- **Blend** ranges from `0.000` to `1.000` and determines how much the weights of neighbouring vertices influence the smoothing process. Lower values preserve more of the current blocking, while higher values produce a stronger smoothing effect.
- **Iterations** ranges from `0` to `10` and determines how many times smoothing is applied. Higher values allow smoothing to influence a wider area.

For Bind Skin, Add Influence, and Flood, **Iterations 0** keeps the result in hard blocking mode. **Smooth** requires Iterations `1` or higher. The default values are Blend `0.250` and Iterations `0`.

## Bind Skin

**Bind Skin** creates a skinCluster on a mesh that does not yet have skin weights.

1. Load an unskinned polygon mesh.
2. Add at least two joints to the list.
3. Optionally set a Global Owner.
4. Choose Blend and Iterations. Use Iterations `0` for a hard initial blocking result, or a positive value to include smoothing.
5. Click **Bind Skin** and wait for the operation to finish.

Bind Skin uses the **entire joint list**, not just the highlighted rows. AD Skin Tool determines the region of each joint on the mesh surface, creates a skinCluster, and applies the calculated skin weights. The influence list is updated once binding is complete.

{{< collapse title="Bind Skin demonstration" collapse="true">}}
![Bind Skin demonstration](/images/documentation/ad-skin-tool/03-bind-skin.gif)
{{< /collapse >}}

## Add Influence

**Add Influence** adds new joints to an existing skinCluster and calculates the weight distribution within their respective regions.

1. Select the new joints in Maya and click **Add Joints To The List**.
2. In the influence list, select the pending joints to add.
3. Make sure the selected pending joints are unlocked.
4. Set Blend and Iterations.
5. Click **Add Influence**.

Only the selected pending joints are added. Existing influences remain part of the skinCluster, and the tool updates the regions claimed by the new influences. After completion, the added rows become bind influences and remain selected in the list.

{{< collapse title="Add Influence demonstration" collapse="true">}}
![Add Influence demonstration](/images/documentation/ad-skin-tool/04-add-influence.gif)
{{< /collapse >}}


## Flood

Flood recalculates the natural regions owned by selected joints that are already **bind influences**.

1. Select one or more joints that are already bind influences in the UI list.
2. In the Maya scene, select vertices, edges, or faces on the loaded mesh for a component operation. To process the whole mesh, select the loaded mesh object.
3. Set Blend and Iterations.
4. Click **Flood**.

With components selected, Flood operates within that component scope. Flood can also be used with Maya Soft Selection and takes its falloff into account within the selected area. Selecting the loaded mesh object instead triggers a confirmation before the entire mesh is processed.

With Iterations `0`, Flood writes a hard regional result. Positive Iterations values apply smoothing to the affected region using the current Blend value. Pending joints selected alongside bind influences are ignored, so use Add Influence to add those joints. Joints selected for Flood must be unlocked. Weights on other locked influences remain unchanged throughout the operation.

{{< collapse title="Flood demonstration" collapse="true">}}
![Flood demonstration](/images/documentation/ad-skin-tool/05-flood.gif)
{{< /collapse >}}

## Smooth

Smooth evens out the distribution of skin weights on selected components or across the loaded mesh.

1. In Maya, select vertices, edges, or faces on the loaded mesh. To smooth the whole mesh, select the loaded mesh object.
2. Set Blend and set Iterations to `1` or higher.
3. Click **Smooth**.

Smooth does not require a joint row to be selected. In component mode, the result takes Maya Soft Selection falloff into account. Object mode displays a confirmation before processing. Weights on locked influences remain unchanged. Vertices with no editable weight are skipped.

{{< collapse title="Smooth demonstration" collapse="true">}}
![Smooth demonstration](/images/documentation/ad-skin-tool/06-smooth.gif)
{{< /collapse >}}

## Skin Weight Visual

Skin Weight Visual displays one bind influence's weights directly on the loaded mesh without changing the stored skin weights.

1. Load a mesh with an existing skinCluster.
2. Select the single bind influence you want to visualise in the influence list.
3. Choose a display mode:
   - **Spectrum:** black, blue, green, yellow, orange, red, and white.
   - **Heat:** black, red, orange, yellow, and white.
   - **Grayscale:** a gradient from black through grey to white.
4. Choose **Off** to restore normal mesh shading.

With **Live Joint Selection** set to **On**, selecting a listed bind joint in Maya highlights it in the UI list and refreshes the active weight visual. Set it to **Off** to keep the displayed influence fixed while the Maya scene selection changes.

The visual refreshes after relevant weight operations, Undo, and Redo. The visualisation is temporary in the Maya viewport and does not change the skin weights in the skinCluster.

{{< collapse title="Skin Weight Visual demonstration" collapse="true">}}
![Skin Weight Visual demonstration](/images/documentation/ad-skin-tool/07-skin-weight-visual.gif)
{{< /collapse >}}

## Mirror Skin Weights Posed Mesh

Mirror uses vertex pairing stored on the mesh so you can mirror skin weights while the character is posed, without returning it to its bind pose. When bind reference geometry is available, it is used to create the pairing.

### Register the mirror pairing

1. Select the mesh to mirror and click **Load Mirror Mesh**. This context is separate from the main Load Mesh context.
2. Choose the symmetry plane:
   - **YZ** mirrors across X.
   - **XZ** mirrors across Y.
   - **XY** mirrors across Z.
3. Choose the source-to-target **Direction** for that axis.
4. Set the centre plane coordinate. Enter the value directly, or select suitable centre components or the mesh transform and click **Register Selected** to calculate it from the selection.
5. Set **Tolerance**. Start with the default `0.001`, then increase it only enough to resolve valid symmetrical counterparts.
6. Enter literal **Left** and **Right** joint name markers, for example `L` / `R`, `L_` / `R_`, or `_l` / `_r`. The markers may be prefixes, suffixes, or infixes, but they must be different.
7. Click **Preview Pairing**.

The preview shows the number of valid vertex pairs, centre vertices, vertices without a match, vertices with ambiguous pairing, and the maximum pairing error. Vertices with pairing issues are selected in Maya for inspection. Preview does not overwrite an existing registered pairing.

When the preview is complete and valid, click **Register Pairing**. The geometry pairing is stored on the mesh and can be reused. If the mesh already contains pairing data, the button becomes **Replace Pairing...** and asks for confirmation before replacing it. If the mesh topology changes, the saved vertex pairing can no longer be used. Run Preview Pairing and save the new pairing using Replace Pairing.

### Apply mirrored weights

1. Load a mirror mesh with an existing valid registered pairing and skinCluster.
2. Set Direction and confirm the Left/Right markers.
3. For mesh mode, leave mesh components unselected or select the complete registered region.
4. For component selection mode, select donor components from one side only. Their registered counterparts become the targets.
5. Click **Mirror Skin Weights**.

Direction determines which side acts as the source and which side receives the mirrored skin weights. Joint influences are paired from the literal Left/Right markers. Weights on locked influences on the target side remain unchanged. Do not select both sides of the same mirror region in component mode.

The Mirror **Reset** button clears the active Mirror Mesh and current UI options. It does not delete a persistent pairing already stored on the mesh.

{{< collapse title="Mirror demonstration" collapse="true">}}
![Mirror demonstration](/images/documentation/ad-skin-tool/08-mirror-optimized.gif)
{{< /collapse >}}

## Transfer Skin Weights

Transfer projects weights from one or more skinned source surfaces onto one or more target meshes. Source meshes provide the reference influences and skin weights to be applied to the target meshes.

### Register sources and targets

1. Select one or more already skinned source meshes and click **Add Selected** under **Sources**. Selecting source components is allowed, but the owning mesh is registered as the donor surface.
2. Select one or more target meshes or their components and click **Add Selected** under **Targets**. Registration records the owning target meshes, and Preview Transfer evaluates the active component scope later.
3. Use **Remove Selected** or **Clear** to edit either list. A mesh cannot be registered as both a source and a target.

The context menu in each list lets you select the highlighted object or all objects registered in that list in the Maya scene.

### Understand target scope

The registered Target list determines which meshes participate. The Maya component selection when Preview runs changes the scope only for matching registered targets:

| Target state at Preview | Resulting scope |
|---|---|
| No components selected on a registered target | The entire target mesh is processed |
| Components selected on a registered skinned target | Only the selected target vertices are processed |
| Components selected on an unskinned target | That component target is skipped and must be bound first |
| Unskinned target used as a whole object | A new target skinCluster can be created during Apply |

You can transfer weights to selected components and entire meshes within the same operation. For example, one target can use selected vertices while another target uses the entire mesh. Components from unregistered meshes do not add those meshes to the transfer.

### Preview and apply

1. Set the intended target component selection, or leave registered targets without selected components for object mode.
2. Click **Preview Transfer**.
3. Review the status summary for registered, active, and skipped targets, requested and writable vertices, locked or empty rows, and maximum source distance.
4. If the preview is valid, click **Transfer Skin Weights**.

Preview calculates and stores correspondence based on the closest points on the source surface. This information is used when the transfer is applied. Preview does not change any weights. If the source or target registration, target component scope, skinCluster, or influence order changes after Preview, run Preview again.

During Apply:

- A new skinCluster is created for a target mesh that does not have one when the transfer is applied to the entire mesh.
- Missing source influences on an existing target are listed before they are added.
- Locked target influences are listed and skipped so their values remain unchanged.
- If either condition applies, the tool presents **Cancel** and **Proceed**. Cancel keeps the Preview available and makes no changes.
- Transfer and adaptive boundary smoothing run as one operation. If an error occurs while processing multiple targets, the changes already made are rolled back to the state before the transfer.

The Transfer **Reset** button clears the registered Source and Target lists and the current Preview. It does not reverse a transfer that has already been applied, so use Maya Undo for that.

{{< collapse title="Transfer demonstration" collapse="true">}}
![Transfer demonstration](/images/documentation/ad-skin-tool/09-transfer-optimized.gif)
{{< /collapse >}}


## Status, Undo, and diagnostics

Each operation displays a short result beneath its section and prints a more detailed report in Maya's Script Editor. Read both when a Preview is partial or when vertices are skipped because of locks, missing writable donor weight, unmatched geometry, or an invalid component scope.

Applied Bind, Add Influence, Flood, Smooth, Mirror, and Transfer operations participate in Maya's Undo workflow. If the result differs from the expected outcome, use Maya Undo before making further edits.

If you encounter any issues while using AD Skin Tool, feel free to contact me at [hello@adiendendra.com](mailto:hello@adiendendra.com). Use **Copy Diagnostics** in the **Tool Help** window to copy information about your Maya version, Maya API, Python, Qt, NumPy, operating system, and processor architecture.

This information helps me identify compatibility and runtime environment issues. Please also include a brief description of the operation you were performing when the issue occurred. There is no need to send confidential production assets or your licence key.
