---
title: "AD Skin Tool: Trial Licensing"
translationKey: "ad-skin-tool-license-workflow-trial"
summary: "Trial activation, session validation, monotonic clock and offline access."
description: "Trial activation, session validation, monotonic clock and offline access."
date: 2026-12-03T00:51:56+11:00
lastmod: 2026-12-16T23:06:42+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
workflow_number: 1
---

{{< architecture-navigation "workflow" >}}

{{< workflow-pager >}}

## Start Trial

When a customer clicks **Start 48-Hour Trial**, Maya sends the device fingerprint to the endpoint `POST /v1/trial/start`. The client does not send the date, time or time zone of the customer's computer.

Lambda uses the fingerprint pepper from SSM to generate an HMAC-SHA256 digest as the trial identifier in DynamoDB. If the device does not already have a trial, Lambda uses server time to determine its start and expiry times.

```python
started_at_epoch = server_time_epoch
trial_expires_at_epoch = started_at_epoch + 48 * 60 * 60
```

If a record already exists, Lambda reuses the stored start and expiry times. A conditional write prevents concurrent requests from creating two trials, while expired records are retained to prevent the same device from receiving another trial.

For an active trial, Lambda asks KMS to sign the entitlement. The client then verifies the signature using the public key, checks that the entitlement matches the customer's device, and stores the initial signed entitlement in `licensing-state.json`.

## Session Validation

Once the trial is activated, customers can use AD Skin Tool offline during the same Maya session. However, when Maya is closed and reopened, AD Skin Tool needs to use server time to determine how much trial time remains.

If the Licensing Service finds trial data stored on the customer's computer and there is no paid entitlement, validation runs automatically through a background worker. A request is sent to `POST /v1/trial/start` with the parameter `validate_only: true` to check an existing trial rather than start a new one.

Lambda retrieves the trial record from DynamoDB using `GetItem` with a strongly consistent read to ensure that the data reflects the most recent successful write. If no record is found, Lambda returns HTTP 404, whereas an expired trial results in an EXPIRED status without a new entitlement being issued.

If the trial is still active, Lambda returns a signed entitlement with an updated issue time, but the expiry remains unchanged from the initial activation. After verifying the signature and the contents of the entitlement, the Licensing Service uses these two timestamps to calculate how much trial time remains. The remaining time is then used to set a monotonic deadline in Maya's memory without modifying the signed entitlement stored on disk.

If Maya opens without an internet connection, features that require a licence remain unavailable until validation succeeds. Customers can click **Retry Now** once the connection is restored. Within the same validated Maya session, customers can reopen the AD Skin Tool panel or switch scenes without revalidation.

## Unix Epoch and Monotonic Clock

In this implementation, both Unix timestamps and the monotonic clock use seconds, but they have different time references. Unix timestamps are measured from 1 January 1970 at 00:00 UTC. Customers in Sydney and Jakarta may see different local times at the same moment, but the timestamp representing that moment is the same. Lambda uses server time as its reference so that changes to the customer's computer clock do not determine when the trial expires. A monotonic clock, on the other hand, does not represent a calendar date or time of day. It measures elapsed time on the device.

For example, a customer reopens Maya 36 hours into the trial. The server returns an entitlement with 12 hours, or 43200 seconds, remaining. If the monotonic clock reads 5000 when the request starts, the client sets the deadline to 48200.

<details class="architecture-diagram" open>
<summary><strong>From Server Epoch to Monotonic Deadline</strong> <em>(Illustration with 12 hours of trial time remaining)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-007/epoch-monotonic-timeline.svg" >}}
</details>

Rather than using the server's epoch values directly to set the monotonic deadline, the client uses the remaining trial time in seconds. The following code shows a simplified version of the calculation.

```python
request_started = trial_clock()

# Request and verify the signed entitlement
remaining = signed_expiry_epoch - signed_issued_at_epoch
monotonic_deadline = request_started + remaining

# Check access when a protected action is requested
expired = trial_clock() >= monotonic_deadline
```

The client reads the monotonic clock before sending the request to ensure that time spent on the request is conservatively deducted from the remaining trial time. Once the deadline is set, the client no longer uses the system epoch to calculate the remaining trial time during that session, so setting the Windows clock back does not change the monotonic deadline. There is also no need for a continuous countdown, since the client only needs to read the monotonic clock when checking the licence status or a protected action.

## Offline Access and Expiry

After successful validation, customers can use all trial features offline until the deadline is reached. The feature gate checks trial validity whenever a protected action is invoked, so the operation is denied if the deadline has been reached. The License window, when not in use, may not update until the next status check.

When Maya is closed and reopened, the client establishes a new deadline based on the remaining time provided by the server. This mechanism does not extend the original expiry stored in DynamoDB.

## Development Verification

Testing in Maya 2027 on Windows showed that session validation, offline access, reconnecting, clock rollback, sleep and restart worked as expected. The clock rollback test showed that the remaining duration continued to decrease even when the computer clock was set back.

In the offline expiry test, the status changed from `TRIAL_ACTIVE` to `TRIAL_EXPIRED` once the deadline was reached. When Maya was restarted with an internet connection, the status remained `TRIAL_EXPIRED`.

Automated regression testing confirmed that all 10 protected actions were denied at and after the deadline, including when the system clock was set back. All 200 automated tests passed before the source code was merged into main.

The reasoning behind this approach and its implications are explained in [ADR-007: Trial Session Validation & Monotonic Clock](/en/documentation/ad-skin-tool-license-adr-007/).

{{< workflow-pager >}}
