---
title: "ADR-007: Trial Session Validation & Monotonic Clock"
translationKey: "ad-skin-tool-license-adr-007"
summary: "Authoritative server time, signed entitlements and offline trial enforcement within a single Maya process."
description: "The architectural decision behind a 48-hour trial with per-process validation in Maya and a monotonic clock."
date: 2026-12-11T22:20:00+11:00
lastmod: 2026-12-16T22:07:00+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 7
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

AD Skin Tool offers a 48-hour trial for potential customers. The trial includes all the features of the full licence, but expires 48 hours after initial activation.

The trial period keeps running even when Maya is closed or the computer is turned off, and setting the computer clock back does not extend it. This also benefits artists, as they do not need to stay connected to the internet while working.

## Decision Drivers

- Preserve the 48-hour trial duration from initial activation.
- Allow offline use without being affected by changes to the system clock.
- Avoid periodic requests to AWS during a single Maya session.
- Retain the existing infrastructure and data model.

## Options Considered

### Local System Clock

Using the system clock is a simple approach because the client can compare the current time directly with the expiry time received from the server. Clock rollback can be detected by storing the highest previously recorded time. However, this approach still relies on the wall clock and the state stored on the customer's computer.

### Monotonic Clock

A monotonic clock measures elapsed time independently of changes to the wall clock. However, the counter has no date reference for determining when the trial should expire after the computer has been turned off and restarted.

### Continuous Online Validation

Another option is to have the backend check trial validity periodically or whenever a customer uses a feature that requires a licence. With this approach, the client does not need to rely on the local clock to determine expiry. However, relying on an internet connection would disrupt artists' workflows, especially when the connection is unstable. This would also generate unnecessary requests to AWS.

## Decision

I chose to combine authoritative server time with a monotonic clock. AWS determines when the trial expires, while Maya measures the remaining time throughout the session.

### Authoritative Server Time

Lambda uses server time when the trial starts. The start and expiry times are stored as Unix timestamps in DynamoDB, so the client does not need to send its local time or time zone to the backend. I use Unix timestamps because they make it easier to calculate durations in seconds and represent the same point in time regardless of the customer's time zone. Unix timestamps are not a security mechanism in themselves. Security in this mechanism relies on server time and the signature on the entitlement.

### Monotonic Clock

For example, a potential customer reopens Maya 36 hours into the trial. After successful validation, the server returns a signed entitlement showing that 12 hours remain. Maya then uses the remaining time to set a deadline based on its local monotonic clock. If the monotonic clock reads 5000 when the request starts, the deadline becomes 48200. These numbers do not represent a specific time of day or date, so the client only needs to check whether the counter has reached the deadline.

<details class="architecture-diagram" open>
<summary><strong>Unix Epoch &amp; Monotonic Clock</strong></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

When the computer clock is set back, the monotonic clock keeps moving forward and the remaining trial time keeps decreasing. The deadline is stored in Maya's memory, and the time spent on the request is also accounted for conservatively to avoid extending the trial.

### Session Validation

Each new Maya process requires online validation if a cached trial exists and there is no paid entitlement. If validation succeeds, Maya can operate offline until the deadline is reached.

I use the existing trial route in read-only mode to retrieve the record from DynamoDB, so the backend does not create a new trial or change the expiry when the client performs session validation.

Within the same process, reopening the AD Skin Tool panel or switching scenes does not require revalidation, and there is no periodic polling for the trial.

## Consequences

This approach allows customers to work offline after successful validation. However, customers need an internet connection to use trial features when they start a new Maya process.

Validating an active trial still requires a Lambda invocation, a DynamoDB read and KMS signing. By limiting validation to the start of the session, I do not need a scheduler or any new AWS resources.

## Mitigation Plan

If there is no internet connection when Maya opens, protected actions remain locked. Customers can use **Retry Now** once the connection is restored without restarting the trial.

I also make sure the backend supports read-only session validation before distributing the new client. This is important because different versions of the client and backend may have incompatible request contracts.

## Verification

I ran tests in AWS Development using Maya 2027 on Windows. The trial was successfully revalidated after restarting Maya and remained usable offline within the validated session. When the computer clock was set back, the remaining trial time continued to decrease. Sleep and resume tests also showed that time spent in sleep mode was taken into account.

I also let the trial run until it expired without an internet connection. The trial remained active before the deadline, and the client displayed an expired status once the deadline was reached. When Maya was reopened with an internet connection, the backend confirmed that the trial had expired.

The request flow and time calculations are explained in [Technical Workflow](/en/documentation/ad-skin-tool-license-workflow/).

{{< adr-pager >}}
