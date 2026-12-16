---
title: "ADR-005: Separation of Development and Production Environments"
translationKey: "ad-skin-tool-license-adr-005"
summary: "Separation of AWS resources, IAM permissions and cryptographic trust between Development and Production, while maintaining artifact parity."
description: "Separation of AWS resources, IAM permissions and cryptographic trust between Development and Production, while maintaining artifact parity."
date: 2026-12-07T13:07:59+11:00
lastmod: 2026-12-16T17:58:00+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 5
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

AD Skin Tool has two licensing environments: Development (DEV) and Production (PROD). Development is used for development, debugging and testing, while Production is the environment used by the commercial version of AD Skin Tool.

For example, after the commercial release of AD Skin Tool, I want to make a change to the device deactivation function. If a bug arises during development and changes the licence status to REVOKED when only the device should be deactivated, separating the environments allows me to test and address the issue in Development without directly affecting customer licences.

In cloud architecture, the scope of a failure's impact is known as the **blast radius**. By separating the two environments, I aim to reduce the blast radius while giving myself the flexibility to develop and test AD Skin Tool without disrupting the service customers use.

<details class="architecture-diagram" open>
<summary><strong>Blast Radius</strong>: <em>Resource separation limits the impact of failures at the application layer. Shared risks at the AWS account level remain.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/blast-radius.svg" >}}
</details>

## Decision Drivers

- Provide an environment for development and testing without affecting customer data.
- Restrict each Lambda function's access to resources in its own environment.
- Prevent Sandbox purchases and DEV signed entitlements from being used in an unmodified Production path.
- Maintain implementation parity between DEV and PROD.
- Keep costs and operational complexity proportionate.

## Options Considered

### Shared Resources

One option is to use a single Lambda function and DynamoDB table for both environments, distinguishing the data by attributes or partition keys. This approach requires fewer AWS resources. However, the application logic must always ensure that test data is not mixed with customer data. In addition, changes to the shared Lambda function could directly affect both environments.

### Separate AWS Resources

Another option is to use two separate sets of AWS resources within a single AWS account. With this approach, I can deploy, test changes and manage Development data more independently without having to maintain two backend codebases.

### Separate AWS Accounts

Separate AWS accounts provide a stronger isolation boundary, including in the management of permissions, deployments and account-level resources. However, at the current scale of AD Skin Tool, managing multiple AWS accounts would add operational complexity that is not yet needed.

## Decision

I chose resource-level isolation within a single AWS account in the Sydney region (ap-southeast-2). Both environments are built from a single infrastructure definition using AWS CDK, with different configurations producing two CloudFormation stacks, `AdSkinToolsLicensing-dev` and `AdSkinToolsLicensing-prod`. With Infrastructure as Code (IaC), I can maintain a consistent infrastructure structure without manually creating and managing every AWS resource.

<details class="architecture-diagram" open>
<summary><strong>Infrastructure and Environment Isolation</strong>: <em>A single infrastructure definition produces two stacks with separate resources.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/infrastructure-isolation.svg" >}}
</details>

### Resource and IAM Isolation

DEV and PROD each have their own API Gateway, Lambda, DynamoDB, IAM execution role, KMS signing key, SSM parameters and CloudWatch Logs. However, separating resources alone is not enough to establish a security boundary.

For example, if the DEV Lambda configuration accidentally points to the PROD DynamoDB table, Lambda will attempt to access that table. However, the IAM execution role restricts Lambda permissions to resource ARNs that belong to its environment. Because the DEV role has no permission to access the PROD table, the request will be denied as long as no other permission grants that access. This means that the environment configuration determines which resource the application attempts to access, while IAM determines whether that access is permitted.

### Application-level Environment Validation

There are other situations that IAM alone cannot address. For example, the PROD Lambda function might receive a webhook for a Sandbox purchase. The function has permission to write to the PROD table, but IAM does not know whether the purchase information comes from a Sandbox or Live transaction.

For this reason, after authenticating the webhook, Lambda checks the payment environment provided by Freemius. If the environment does not match, Lambda returns HTTP 200 IGNORED_ENVIRONMENT without recording the transaction in DynamoDB. With this approach, IAM restricts access to resources, while application-level validation ensures that the data being processed belongs to the correct environment.

### Cryptographic Isolation

I use different KMS signing keys for DEV and PROD. Entitlements issued by the DEV Lambda function are signed with the DEV private key, while the commercial artifact uses the PROD public key. As a result, DEV entitlements cannot pass signature verification in an unmodified commercial artifact.

If both environments used the same signing key, Maya could not distinguish where an entitlement came from based on its digital signature alone. By separating the signing keys and restricting each Lambda function's permissions, I can establish a cryptographic trust boundary that keeps DEV and PROD independent of one another.

The commercial artifact also uses a pinned Production API endpoint and public key. The API endpoint determines where licensing requests are sent, while Maya uses the public key to verify signatures generated by the Production signing key.

<details class="architecture-diagram" open>
<summary><strong>Defense in Depth</strong>: <em>IAM, application-level validation and cryptographic verification address three different failure scenarios.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/defense-in-depth.svg" >}}
</details>

### Development-Production Parity

Separating the environments does not mean I want two different implementations of AD Skin Tool. When testing native artifacts, I use a copy of the Production release candidate with the Development licensing configuration. Runtime files and native binaries are compared using SHA-256 to verify that they match, with differences limited to the API endpoint and public verification key. This allows me to use a Sandbox licence to perform regression testing in Maya against the same implementation as the commercial release candidate without making a Production purchase.

<details class="architecture-diagram" open>
<summary><strong>Development-Production Artifact Parity</strong>: <em>Comparison results for the Maya 2027 Windows release candidate. Only two configuration values in release.py differ.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-005/artifact-parity.svg" >}}
</details>

## Consequences

By separating DEV and PROD, I have more flexibility to develop AD Skin Tool after its commercial release. Configuration errors, infrastructure changes and bugs found during testing can be addressed in Development without directly affecting Production. The combination of resource isolation, IAM, application-level validation and cryptographic verification provides layered protection known as **defense in depth**.

On the other hand, I need to manage two sets of AWS resources, including the additional cost of a KMS signing key. Because both environments remain within a single AWS account, some risks are not fully isolated, such as account-level permissions and service quotas. However, for the current needs of AD Skin Tool, I consider resource-level isolation to provide a good balance between security, cost and ease of operation.

## Mitigation Plan

Because Development is used only for internal testing, I do not distribute Development artifacts to customers. This also makes it easier for me to monitor licensing activity through DynamoDB, Freemius Sandbox and CloudWatch. If any unrecognised licence activity is detected, I can revoke the licence using the existing revocation mechanism, while taking the offline access limit into account.

I also apply different resource management policies. Development infrastructure is designed to be rebuilt when needed, while Production holds customer licensing data that needs to be retained. For this reason, I use resource retention, deletion protection and point-in-time recovery in Production. Replacing the signing key also requires careful planning because the public key already distributed with commercial artifacts is still used to verify entitlements.

## Verification

To verify that the separation of the two environments works as designed, I reviewed the infrastructure code, IAM permissions and environment configuration, and carried out tests using Freemius Sandbox. One of the scenarios I tested was Production receiving a Sandbox webhook. The backend recognised the environment mismatch and ignored the event without modifying Production licensing data.

Separating the environments also helped me when I carried out native hardening for AD Skin Tool. For one Maya 2027 Windows release candidate, the SHA-256 comparison showed that all 31 native binaries were identical between DEV and PROD. Of the 103 files examined, the only differences were two licensing configuration values in `release.py`. These results provide a basis for me to carry out regression testing on AD Skin Tool features using the Development environment without having to change the implementation customers will receive. Actual testing in Maya and Production verification remain part of the release process.

{{< adr-pager >}}
