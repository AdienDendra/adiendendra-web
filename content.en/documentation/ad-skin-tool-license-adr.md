---
title: "AD Skin Tool: Architecture Decision Records"
translationKey: "ad-skin-tool-license-adr"
summary: "Architecture decisions behind the AD Skin Tool licensing system."
description: "Architecture decisions behind the AD Skin Tool licensing system."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-11T23:20:35+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: false
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "adr" >}}

In building the AD Skin Tool licensing backend, I use Architecture Decision Records (ADR) to document the reasons behind my architecture choices, the alternatives I considered, their implications, mitigation plans and verification results.

<div class="skinarch-adr-index">
<a class="skinarch-adr-card skinarch-adr-orange" href="/en/documentation/ad-skin-tool-license-adr-001/">
<div class="skinarch-adr-card-meta"><span>ADR-001</span></div>
<h2 class="skinarch-adr-card-title">API Gateway &amp; Lambda</h2>
<p>Why I chose request-driven compute and HTTP API over EC2, Fargate and Function URL.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-blue" href="/en/documentation/ad-skin-tool-license-adr-002/">
<div class="skinarch-adr-card-meta"><span>ADR-002</span></div>
<h2 class="skinarch-adr-card-title">DynamoDB</h2>
<p>The choice of database and data model for the licensing system.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-red" href="/en/documentation/ad-skin-tool-license-adr-003/">
<div class="skinarch-adr-card-meta"><span>ADR-003</span></div>
<h2 class="skinarch-adr-card-title">IAM, SSM &amp; KMS</h2>
<p>Access control, secret management and cryptographic signing.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-purple" href="/en/documentation/ad-skin-tool-license-adr-004/">
<div class="skinarch-adr-card-meta"><span>ADR-004</span></div>
<h2 class="skinarch-adr-card-title">Webhook &amp; Idempotency</h2>
<p>Maintaining transaction data consistency and handling duplicate events.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-green" href="/en/documentation/ad-skin-tool-license-adr-005/">
<div class="skinarch-adr-card-meta"><span>ADR-005</span></div>
<h2 class="skinarch-adr-card-title">Environment Isolation</h2>
<p>Separation of Development and Production environments.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-pink" href="/en/documentation/ad-skin-tool-license-adr-006/">
<div class="skinarch-adr-card-meta"><span>ADR-006</span></div>
<h2 class="skinarch-adr-card-title">Monitoring &amp; Reliability</h2>
<p>Failure handling, observability, throttling and scaling strategy.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
<a class="skinarch-adr-card skinarch-adr-orange" href="/en/documentation/ad-skin-tool-license-adr-007/">
<div class="skinarch-adr-card-meta"><span>ADR-007</span></div>
<h2 class="skinarch-adr-card-title">Trial Session Validation &amp; Monotonic Clock</h2>
<p>Authoritative server time, offline trial enforcement, architectural trade-offs and acceptance testing results.</p>
<span class="skinarch-adr-card-link">Read architecture decision <span aria-hidden="true">→</span></span>
</a>
</div>
