---
title: "ADR-007: Trial Session Validation & Monotonic Clock"
translationKey: "ad-skin-tool-license-adr-007"
summary: "Authoritative server time, signed entitlements and offline trial enforcement within a single Maya process."
description: "The architectural decision behind a 48-hour trial with per-process validation in Maya and a monotonic clock."
date: 2026-12-11T22:20:00+11:00
lastmod: 2026-12-11T23:40:29+11:00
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

AD Skin Tool provides a 48-hour trial for potential customers. All features available in the full licence are also available during the trial, with the difference being that access is limited to 48 hours from the initial activation.

The trial duration continues to elapse even when Maya is closed or the computer is switched off. Setting the computer clock back does not extend the trial period. This mechanism also benefits artists because they do not need to stay connected to the internet while working.

## Decision Drivers

- Preserve the 48-hour trial duration from initial activation.
- Allow offline use without depending on changes to the system clock.
- Avoid periodic requests to AWS during a single Maya session.
- Retain the existing infrastructure and data model.

## Options Considered

### Local System Clock

Using the system clock is a simple approach because the client can compare the current time directly with the expiry time received from the server. Clock rollback can be detected by storing the highest previously recorded time. However, this approach still depends on the calendar clock and the state stored on the customer's computer.

### Monotonic Clock

A monotonic clock can measure elapsed time without being affected by changes to the calendar clock. However, the counter has no date reference that can be used to determine when the trial should expire after the computer has been switched off and restarted.

### Continuous Online Validation

Another option is to have the backend check trial validity periodically or whenever a customer uses a feature that requires a licence. With this approach, the client does not need to rely on the local clock to determine expiry. However, the dependency on an internet connection would disrupt artists' workflows, particularly when connectivity is unstable. It would also generate unnecessary additional requests to AWS.

## Decision

I chose to combine authoritative server time with a monotonic clock. AWS determines when the trial expires, while Maya measures the remaining time throughout the session.

### Authoritative Server Time

Lambda uses server time when the trial starts. The start and expiry times are stored as Unix timestamps in DynamoDB. The client does not need to send its local time or time zone to the backend.

I use Unix timestamps because they make it easier to calculate durations in seconds. This format also represents the same point in time regardless of the customer's time zone. A Unix timestamp is not a security mechanism in itself. What matters for security is that the time comes from the server and that the entitlement is signed.

### Monotonic Clock

Imagine a potential customer reopens Maya after 36 hours of the trial have elapsed. When validation succeeds, the server provides a signed entitlement indicating that 12 hours remain.

Maya then uses this remaining time to establish a deadline based on its local monotonic clock. If the monotonic clock value at the start of the request is 5000, the deadline becomes 48200. These numbers do not represent a specific time of day or date. The client only needs to know whether the counter has reached the deadline.

<details class="architecture-diagram" open>
<summary><strong>Unix Epoch &amp; Monotonic Clock</strong></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

When the computer clock is set back, the monotonic clock continues moving forward and the remaining trial time continues to decrease. The deadline is stored in Maya's memory. Time spent during the request is also accounted for conservatively so that it does not extend the trial duration.

### Session Validation

Each new Maya process requires online validation if a cached trial exists and there is no paid entitlement. If validation succeeds, Maya can operate offline until the deadline is reached.

I use the existing trial route in read-only mode to retrieve the record from DynamoDB. The backend does not create a new trial or change the expiry when the client performs session validation.

Within the same process, reopening the AD Skin Tool panel or switching scenes does not require another validation. There is no periodic polling for the trial.

## Consequences

This approach allows customers to work offline after successful validation. However, customers opening Maya in a new process must have an internet connection before they can use the trial features.

Each validation of an active trial still requires a Lambda execution, a DynamoDB read and KMS signing. By limiting validation to the start of the session, I do not need to introduce a scheduler or any new AWS resources.

## Mitigation Plan

If an internet connection is unavailable when Maya is opened, protected actions remain locked. Customers can use Retry Now once connectivity is restored without restarting the trial.

I also ensure that the backend supports read-only session validation before distributing the new client. This is important because different versions of the client and backend may have incompatible request contracts.

## Verification

I carried out testing in AWS Development using Maya 2027 on Windows. The trial was successfully validated again after restarting Maya and remained usable offline within the validated session. When the computer clock was set back, the remaining trial time continued to decrease. Sleep and resume tests also showed that time spent while the computer was asleep was taken into account.

I also allowed the trial to run until it expired without an internet connection. Before the deadline, the trial remained active. Once the deadline was reached, the client displayed an expired status. When Maya was reopened with an internet connection, the backend confirmed that the trial had expired.

The request flow and time calculations are explained in [Technical Workflow](https://adiendendra.com/id/documentation/ad-skin-tool-license-workflow/).

{{< adr-pager >}}
