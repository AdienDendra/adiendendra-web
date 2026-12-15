---
title: "AD Skin Tool: Technical Workflow"
translationKey: "ad-skin-tool-license-workflow"
summary: "The technical workflow of the AD Skin Tool licensing system."
description: "The technical workflow of the AD Skin Tool licensing system."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-12T00:00:03+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "workflow" >}}

## Trial Licensing

### Start Trial

When a customer clicks **Start 48-Hour Trial**, Maya sends the device fingerprint to the endpoint `POST /v1/trial/start`. The client does not send the date, time or time zone of the customer's computer.

Lambda uses the fingerprint pepper from SSM to generate an HMAC-SHA256 digest that serves as the trial identifier in DynamoDB. If the device does not already have a trial, Lambda determines its start and expiry times based on server time.

```python
started_at_epoch = server_time_epoch
trial_expires_at_epoch = started_at_epoch + 48 * 60 * 60
```

If a record already exists, Lambda reuses the stored start and expiry times. A conditional write ensures that two concurrent requests do not create two trials. Expired records are retained so that the same device cannot receive another trial.

For an active trial, Lambda requests KMS to sign the entitlement. The client verifies the signature using the public key, checks that the entitlement matches the customer's device and stores the initial signed entitlement in `licensing-state.json`.

### Session Validation

Once the trial is activated, customers can use AD Skin Tool without an internet connection throughout the same Maya session. However, when Maya is closed and reopened, AD Skin Tool needs to determine how much trial time remains based on server time.

If the Licensing Service finds locally stored trial data and there is no paid entitlement, validation runs automatically through a background worker. The request is sent to `POST /v1/trial/start` with the parameter `validate_only: true`, as the intention is to check an existing trial rather than start a new one.

Lambda retrieves the trial record from DynamoDB using GetItem with a strongly consistent read to ensure that the data reflects the most recent successful write. If no record is found, Lambda returns HTTP 404. If the trial has expired, Lambda returns an EXPIRED status without issuing a new entitlement.

If the trial is still active, Lambda returns a signed entitlement with a new issuance time, but the expiry remains the same as when the trial was first activated. After verifying the signature and the contents of the entitlement, the Licensing Service can calculate the remaining trial duration from these two time values. This remaining duration is used to establish a monotonic deadline in Maya's memory without modifying the signed entitlement stored on disk.

If Maya is opened without an internet connection, features that require a licence remain unavailable until validation succeeds. Customers can click **Retry Now** once connectivity is restored. As long as Maya is running in the same validated session, reopening the AD Skin Tool panel or switching scenes does not require another validation.

### Unix Epoch and Monotonic Clock

Unix timestamps and monotonic clocks both use seconds, but they have different time references.

Unix timestamps are measured from 1 January 1970 at 00:00 UTC. Customers in Sydney and Jakarta may see different local times at the same moment, but the timestamp representing that point in time is the same. Lambda uses server time as its reference so that changes to the customer's computer clock do not determine when the trial expires.

A monotonic clock, on the other hand, does not represent a calendar date or time of day. Its purpose is to measure elapsed time on the device.

Imagine a customer reopens Maya after 36 hours of the trial have elapsed. The server provides an entitlement with 12 hours, or 43200 seconds, remaining. If the monotonic clock reads 5000 when the request begins, the client sets the deadline to 48200.

<details class="architecture-diagram" open>
<summary><strong>From Server Epoch to Monotonic Deadline</strong> <em>(Illustration with 12 hours of trial time remaining)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

What is carried over from the server time reference to the monotonic clock is not the epoch value itself, but the duration in seconds. Below is a simplified version of the calculation used by the client.

```python
request_started = trial_clock()

# Request and verify the signed entitlement
remaining = signed_expiry_epoch - signed_issued_at_epoch
monotonic_deadline = request_started + remaining

# Check access when a protected action is requested
expired = trial_clock() >= monotonic_deadline
```

The client captures the monotonic clock value before sending the request so that time spent during the request is conservatively deducted from the remaining trial duration.

Once the deadline has been established, the client no longer uses the system epoch to calculate the remaining trial time within that session. Setting the Windows clock back does not change the monotonic deadline. The client also does not need to run a continuous countdown, as it only needs to read the monotonic clock when the licence status or a protected action is checked.

### Offline Access and Expiry

After successful validation, customers can use all trial features without an internet connection until the deadline is reached. The feature gate checks trial validity when a protected action is invoked. If the deadline has been reached, the operation is denied. The License window, when not in use, may only update the next time the status is checked.

When Maya is closed and reopened, the client establishes a new deadline based on the remaining time provided by the server. This mechanism does not extend the original expiry stored in DynamoDB.

### Development Verification

Testing in Maya 2027 on Windows showed that session validation, offline access, reconnecting, clock rollback, sleep and restart worked as expected. The clock rollback test showed that the remaining duration continued to decrease even when the computer clock was set back.

In the offline expiry test, the status changed from `TRIAL_ACTIVE` to `TRIAL_EXPIRED` once the deadline was reached. When Maya was restarted with an internet connection, the status remained `TRIAL_EXPIRED`.

Automated regression testing confirmed that all 10 protected actions were denied at and after the deadline, including when the system clock was set back. All 200 automated tests passed before the source code was merged into main.

The reasoning behind this approach and its implications are explained in [ADR-007: Trial Session Validation & Monotonic Clock](/en/documentation/ad-skin-tool-license-adr-007/).
