---
title: "AD Skin Tool: Technical Workflow"
translationKey: "ad-skin-tool-license-workflow"
summary: "The technical workflow of the AD Skin Tool licensing system."
description: "The technical workflow of the AD Skin Tool licensing system."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-16T23:06:42+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: false
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "workflow" >}}

The Technical Workflow covers how each communication path in the AD Skin Tool licensing system works, from purchase registration to licence usage in Autodesk Maya.

<div class="skinarch-adr-index">
<a class="skinarch-adr-card skinarch-adr-purple" href="/en/documentation/ad-skin-tool-license-workflow-commerce/">
<div class="skinarch-adr-card-meta"><span>Freemius ↔ AWS</span><span class="skinarch-adr-status">Coming soon</span></div>
<h2 class="skinarch-adr-card-title">Commerce Integration</h2>
<p>Purchases, webhook authentication, licence registration, idempotency and refunds.</p>
<span class="skinarch-adr-card-link">Read technical workflow <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-orange" href="/en/documentation/ad-skin-tool-license-workflow-trial/">
<div class="skinarch-adr-card-meta"><span>Maya Trial ↔ AWS</span></div>
<h2 class="skinarch-adr-card-title">Trial Licensing</h2>
<p>Trial activation, session validation, monotonic clock and offline access.</p>
<span class="skinarch-adr-card-link">Read technical workflow <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-blue" href="/en/documentation/ad-skin-tool-license-workflow-paid/">
<div class="skinarch-adr-card-meta"><span>Maya Full License ↔ AWS</span><span class="skinarch-adr-status">Coming soon</span></div>
<h2 class="skinarch-adr-card-title">Paid Licensing</h2>
<p>Paid licence activation, validation and deactivation.</p>
<span class="skinarch-adr-card-link">Read technical workflow <span aria-hidden="true">→</span></span>
</a>
</div>
