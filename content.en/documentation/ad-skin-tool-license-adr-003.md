---
title: "ADR-003: Protect Licensing Secrets and Signing Keys with IAM, SSM, and KMS"
translationKey: "ad-skin-tool-license-adr-003"
summary: "Why I chose IAM, SSM Parameter Store and AWS KMS for secret management, access control and digital signing."
description: "Why I chose IAM, SSM Parameter Store and AWS KMS for secret management, access control and digital signing."
date: 2026-12-06T00:39:33+11:00
lastmod: 2026-12-14T22:32:07+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 3
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

In building the AD Skin Tool licensing backend, I need to ensure not only that purchases and licence activations work as intended, but also that the information the system processes can be trusted and protected.

For example, when a customer purchases AD Skin Tool, Freemius sends a webhook that is processed by Lambda. Once the licence is registered in DynamoDB, the customer can activate it through Autodesk Maya and use the tool without being continuously connected to the internet.

This flow brings three questions into focus:

- How does the backend verify that a webhook genuinely comes from Freemius?
- How can Lambda's access to sensitive information and AWS resources be restricted?
- How does Maya verify that a locally stored entitlement was issued by the backend and has not been altered?

These questions form the basis for my design of secret management, access control and digital signing in the AD Skin Tool licensing system.

## Decision Drivers

- Keep secrets separate from source code and deployment configuration.
- Restrict Lambda permissions according to the principle of least privilege.
- Protect the private signing key from direct access by the application runtime.
- Allow Maya to verify entitlements locally.
- Keep costs and operational complexity proportional to the product's needs.

## Options Considered

### Secret Management

One approach is to store secrets directly in Lambda environment variables. Although AWS Lambda supports encryption at rest, this makes the secret values part of the function configuration. For this reason, I chose to keep secret management separate from the Lambda configuration so that the secret values can be managed independently.

AWS Secrets Manager could meet these requirements and also offers support for automatic rotation. However, as I currently manage only three secrets and rotate them manually, SSM Parameter Store with SecureString meets the licensing backend's needs without introducing disproportionate cost or complexity.

### Digital Signing

To support offline use of AD Skin Tool, Maya needs to store entitlement information on the customer's computer. Imagine if an entitlement's expiry information were stored in a JSON file without any verification mechanism. Customers could technically alter that information, leaving Maya without an adequate way to verify its authenticity.

HMAC can protect data integrity, but verification requires the same shared secret used to generate the HMAC. This means that the secret would need to be distributed with the application if verification takes place locally.

For this reason, I chose asymmetric signing, which uses two different keys for signing and verification. With AWS KMS, the private key can remain under AWS management, while Maya only needs the public key to verify the signature.

## Decision

Based on these considerations, I use a combination of SSM Parameter Store, IAM and AWS KMS, each with complementary security responsibilities.

### SSM Parameter Store

The AD Skin Tool licensing backend stores three secrets using SecureString.

| Secret | Responsibility |
|---|---|
| Webhook Secret | Verifies webhooks from Freemius using HMAC-SHA256. |
| Freemius API Token | Authorises Lambda to access the Freemius API. |
| Fingerprint Pepper | Generates the HMAC digest for the device identity stored in DynamoDB. |

When Lambda needs one of these secrets, it reads the parameter name from its environment variables and retrieves the value through SSM Parameter Store. AWS KMS is used to encrypt the secret values at rest and decrypt them when needed. This means that Lambda environment variables contain only references to the parameters, not the secret values themselves.

<details class="architecture-diagram" open>
<summary><strong>Secret Management</strong>: <em>Secrets are stored separately from the Lambda configuration and protected using KMS encryption.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/secret-management.svg" >}}
</details>

### IAM Access Control

Although Lambda needs access to several AWS services, it does not need every operation those services provide. For example, Lambda needs to read and update licensing records in DynamoDB, but it does not need to perform a Scan across the entire table.

To restrict this access, I use an IAM execution role with permissions defined for specific operations and resource ARNs. I apply the same principle to SSM Parameter Store, AWS KMS and CloudWatch Logs, so Lambda has only the permissions it needs to fulfil its responsibilities. This is known as the principle of least privilege.

<details class="architecture-diagram" open>
<summary><strong>Least Privilege Access</strong>: <em>IAM defines Lambda permissions for specific resources. The diagram shows a policy summary, not the complete set of permissions.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/least-privilege-access.svg" >}}
</details>

### AWS KMS Asymmetric Signing

After a customer successfully activates a licence, Lambda constructs an entitlement payload containing information about device binding, the time of issuance, the online validation schedule and the expiry time. AWS KMS then signs the payload using an ECC_NIST_P256 asymmetric key with the ECDSA_SHA_256 signing algorithm. Maya receives the payload and digital signature and stores them locally in the `licensing-state.json` file.

When customers use AD Skin Tool, Maya can verify the signature using the public key distributed with the application, and check the device identity and entitlement validity locally. With this mechanism, Maya does not need to contact AWS every time a customer uses a feature of AD Skin Tool.

<details class="architecture-diagram" open>
<summary><strong>Entitlement Signing and Offline Verification</strong>: <em>The private key remains in KMS, while Maya uses the public key to verify the locally stored signed entitlement.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/entitlement-signing-offline-verification.svg" >}}
</details>

For paid licences, online validation is required after seven days, while a valid entitlement can still be used up to the 30-day limit if the connection to the licensing backend experiences a temporary disruption. Every successful online validation produces a new signed entitlement with updated validity periods.

<details class="architecture-diagram" open>
<summary><strong>Entitlement Lifecycle</strong>: <em>The offline grace period only applies if online validation fails temporarily and the entitlement remains valid.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-003/entitlement-lifecycle.svg" >}}
</details>

## Consequences

With this approach, I can separate secret storage, permission management and digital signing without directly managing private signing key material.

However, secret values retrieved from SSM are still available in plaintext in Lambda's runtime memory when used. Lambda also has permission to request signing operations from KMS, so application runtime security remains an important part of the licensing architecture.

On the Maya side, the digital signature protects the authenticity and integrity of the entitlement. It does not encrypt the entire local licensing state or guarantee that the application code cannot be modified.

The backend also depends on the availability of SSM and KMS, and I need to account for operational costs and management of the signing key lifecycle.

## Mitigation Plan

To reduce the risk of unauthorised access, I restrict IAM permissions to the required operations and resources, and avoid storing backend secrets in source code or application logs.

If secret rotation is needed, changes must account for values that may still be cached in warm Lambda execution environments. Rotation of the fingerprint pepper also needs to be planned so that it does not disrupt existing device identities stored in DynamoDB.

If SSM or KMS is unavailable when needed, the backend does not issue a new entitlement. However, customers who still have a valid paid entitlement can continue using the tool within the offline access limit.

For the signing key, I use a resource retention policy in Production. Replacing the key needs to be planned because Maya requires the corresponding public key for verification.

## Verification

The IAM execution role, SSM parameter references and asymmetric signing key configuration can be reviewed in the AD Skin Tool infrastructure code.

At the implementation level, webhook verification, secret retrieval, entitlement signing and local verification have separate responsibilities.

These mechanisms allow the licensing backend to issue entitlements that Maya can verify locally without distributing backend secrets or the private signing key to customers.

{{< adr-pager >}}
