---
title: "AD Skin Tool: Paid Licensing"
translationKey: "ad-skin-tool-license-workflow-paid"
summary: "Paid licence activation, validation and deactivation."
description: "Paid licence activation, validation and deactivation."
date: 2026-12-16T23:06:42+11:00
lastmod: 2026-12-16T23:46:11+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
workflow_number: 3
---

{{< architecture-navigation "workflow" >}}

{{< workflow-pager >}}

## License Activation

After purchasing AD Skin Tool through Freemius, the customer receives a license key to activate the tool. When the customer enters the license key and clicks **Activate License**, Maya sends the license key and device fingerprint to the following endpoint:

```text
POST /v1/license/activate
```

Lambda receives the request through API Gateway and generates a SHA-256 digest of the license key using the same hashing mechanism described in Commerce Integration. The digest is used to look up the `KEY_LOOKUP` record in DynamoDB, which points to the customer's `LICENSE` record. Activation therefore does not require another request to the Freemius API, since the information needed to determine the license status is already available in DynamoDB.

## Device Identification

To limit a license to a maximum of two active devices, the client needs a way to identify devices consistently. AD Skin Tool therefore uses the identity available on each operating system.

| Operating System | Device Identity |
| --- | --- |
| Windows | MachineGuid |
| macOS | IOPlatformUUID |
| Linux | Machine ID |

The client generates a device fingerprint using SHA-256 before sending it to AWS, so the original device identity does not need to be transmitted over the network. Lambda then uses the fingerprint pepper from SSM Parameter Store to generate an HMAC-SHA256 digest as the device identity stored in DynamoDB. With this approach, reinstalling AD Skin Tool or using a different version of Maya on the same device does not automatically consume another device slot, provided the device identity remains unchanged.

## Device Registration

After locating the license record, Lambda reads the license status, the number of active devices and the status of the device requesting activation. If the license is still active and the device is not already registered as active, Lambda makes two changes using `TransactWriteItems`:

- Increment the value of `active_device_count` in the `LICENSE` record.
- Create or update the `DEVICE` record with the status `ACTIVE`.

Both changes must succeed together to keep the active device count consistent with the stored device records.

For example, a customer has already activated their license on one computer, while two other computers attempt activation at almost the same time.

<details class="architecture-diagram" open>
<summary><strong>Concurrent Device Activation</strong> <em>(Illustration in which Device B succeeds first)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/workflow/concurrent-device-activation.svg" >}}
</details>

In this scenario, conditional writes ensure that only one transaction can succeed based on the previously read value of `active_device_count`. If a transaction conflict occurs, Lambda reads the data again to obtain the latest state. Once the number of active devices reaches two, activation of a third device is rejected with HTTP 409 and the error code `DEVICE_LIMIT_REACHED`. If the customer reactivates a device that is already active, Lambda returns the outcome `LICENSE_ALREADY_ACTIVE` without increasing the active device count.

## Signed Entitlement

After successful activation, Lambda asks AWS KMS to sign the entitlement using an asymmetric key with the signing algorithm `ECDSA_SHA_256`. An entitlement is digital proof that the client uses to determine whether the device is authorized to use AD Skin Tool features. Unlike a trial, which has a fixed expiry from the initial activation, a paid entitlement has two time limits that are updated whenever activation or validation succeeds.

```python
validate_after_epoch = issued_at_epoch + 7 * 24 * 60 * 60

expires_at_epoch = issued_at_epoch + 30 * 24 * 60 * 60
```

| Entitlement Field | Description |
| --- | --- |
| `entitlement_type` | Specifies the entitlement type, `PAID`. |
| `device_binding` | Binds the entitlement to a specific device. |
| `issued_at_epoch` | The entitlement's issue time based on server time. |
| `validate_after_epoch` | The time when the next online validation is required. |
| `expires_at_epoch` | The maximum offline access deadline. |
| `schema_version` | The version of the entitlement structure. |

Lambda returns the payload and digital signature to the client. The client then uses the public key included in AD Skin Tool to verify the signature and separately checks the device binding and entitlement contents before storing them. The signed entitlement and license key are stored locally in `licensing-state.json`, with the license key needed for subsequent validation and deactivation. The private key used to sign entitlements remains in AWS KMS and is not distributed to customers.

## Automatic Validation

I use a seven-day interval for online validation. During this period, AD Skin Tool can check the validity of the entitlement locally without sending a request to AWS every time a customer uses a feature. When the next validation is due, a background worker runs the validation when the tool is opened or a protected action is used. The client then sends the license key and device fingerprint to the following endpoint:

```text
POST /v1/license/validate
```

Lambda uses the license key digest to look up the license record, then reads the `LICENSE` and `DEVICE` records using `TransactGetItems`. If both records have the status `ACTIVE` and the license data is consistent, Lambda issues a new entitlement signed using KMS with an updated issue time. The client verifies the new entitlement before replacing the previous paid entitlement stored locally. This validation process neither increases the active device count nor changes the device status in DynamoDB.

## Offline Access and Expiry

As a Creature TD, I do not want artists' work to be interrupted simply because of an internet connection or licensing server issue. When online validation fails due to a temporary disruption, customers can therefore continue using all features as long as the locally stored signed entitlement is still valid and has not expired.

<details class="architecture-diagram" open>
<summary><strong>Paid License Validation Timeline</strong> <em>(Illustration with no successful online validation after initial activation)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/workflow/paid-validation-timeline.svg" >}}
</details>

If validation fails due to a temporary disruption, the client uses a one-hour retry cooldown to avoid sending repeated requests while artists are working. Customers can also use **Retry Now** to validate manually. Once the 30-day limit from the last successful activation or validation is reached, the feature gate denies access to protected actions until online validation succeeds again.

The end of offline access does not mean that the customer's license has expired. The license is permanent, while the signed entitlement has a limited validity period.

## Clock Rollback Detection

Unlike the trial, which uses a monotonic clock within a single Maya session, paid licensing needs to support offline use even after Maya or the computer has been restarted. To detect clock rollback, the client stores the highest previously recorded time in the `last_seen_epoch` field of its local state. This mechanism is known as a **high-water mark**.

Under normal conditions, the client determines the effective time using the following calculation:

```python
effective_now = max(
    current_time_epoch,
    last_seen_epoch,
    issued_at_epoch,
)
```

If the computer clock is set back below the high-water mark and no new entitlement meets the recovery conditions, the client detects a `CLOCK_ROLLBACK` condition. The customer then needs to correct the computer clock and validate again. This approach helps prevent clock rollback from extending offline access, although it still has limitations because it relies on the local state on the customer's computer.

## License Revocation

When a license is revoked through the Commerce Integration mechanism, the status of its `LICENSE` record in DynamoDB changes to `REVOKED`. When the client performs online validation, Lambda rejects the request with HTTP 403 and the error code `LICENSE_REVOKED`. The client then removes the locally stored paid entitlement and license key, records the rejection status received from the server, and disables access to protected actions.

However, if the device is offline and has not yet received information about the revocation, the client can still use the previous signed entitlement until the offline access limit is reached. This is a consequence of offline licensing, since AWS cannot directly change the entitlement status on a device that is not connected to the server.

## Device Deactivation

Customers who want to transfer their license to another computer can use **Deactivate This Device**. The client then sends the license key and device fingerprint to the following endpoint:

```text
POST /v1/license/deactivate
```

Lambda looks up the corresponding license and device records, then makes two changes in a single DynamoDB transaction:

- Decrement `active_device_count` by one.
- Change the status of the `DEVICE` record to `DEACTIVATED`.

The device record is not deleted, and a conditional write ensures that deactivating an already deactivated device does not decrement the device count a second time. Once the client receives a response confirming successful deactivation, the paid entitlement and license key are removed from the local state. Deactivation applies only to that device, so the license status remains `ACTIVE` and other devices using the same license are unaffected.

## Failure and Recovery

During activation, DynamoDB is updated before Lambda asks KMS to sign the entitlement. If DynamoDB successfully records the activation but KMS encounters a failure, the customer has not yet received a signed entitlement even though the device is already registered as active. When the customer retries, Lambda recognizes the already active device and issues an entitlement without increasing the device count.

A similar mechanism applies to deactivation. If the transaction succeeds but the client does not receive the response, the local licensing data is retained so the customer can retry. Lambda then recognizes the already deactivated device and returns the outcome `LICENSE_ALREADY_DEACTIVATED` without decrementing the device count again.

## Development Verification

Tests in AWS Development using Freemius Sandbox, Maya and synthetic device fingerprints produced the following results:

| Scenario | Observed Result |
| --- | --- |
| Activation of two devices | Successful |
| Activation of a third device | HTTP 409 `DEVICE_LIMIT_REACHED` |
| Device deactivation | `LICENSE_DEACTIVATED` |
| Reuse of a device slot | Successful |
| Validation of an active device | HTTP 200 `LICENSE_VALIDATED` |
| Validation of a deactivated device | HTTP 403 `DEVICE_NOT_ACTIVE` |
| Validation after a refund | HTTP 403 `LICENSE_REVOKED` |

The test results show that the device limit, device registration, online validation, deactivation and refund-driven revocation work as defined by the licensing policy.

{{< workflow-pager >}}
