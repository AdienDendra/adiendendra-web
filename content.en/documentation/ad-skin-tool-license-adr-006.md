---
title: "ADR-006: Monitoring, Failure Handling & Reliability"
translationKey: "ad-skin-tool-license-adr-006"
summary: "Monitoring, failure recovery, client-side validation and capacity planning for the licensing backend."
description: "Monitoring, failure recovery, client-side validation and capacity planning for the licensing backend."
date: 2026-12-07T20:26:46+11:00
lastmod: 2026-12-16T18:09:44+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 6
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

An architecture that works well during development may not behave the same way when many customers start using it.

Imagine five customers activating their licences at the same time while another customer has just completed a payment through Freemius. If the backend does not have enough capacity to process the purchase, that customer may have already paid but still be unable to activate their licence in Maya.

In designing the AD Skin Tool licensing backend, I want not only to ensure that the system works well under normal conditions, but also to understand how it responds to failures, how those failures can be identified and how the service can be restored.

## Decision Drivers

- Maintain visibility into the health and failures of the licensing backend.
- Preserve customer access during temporary disruptions.
- Ensure that purchases which fail to process can be recovered.
- Understand infrastructure capacity limits before customer numbers grow.
- Avoid introducing operational complexity that is not yet needed.

## Options Considered

### Shared Infrastructure

Currently, requests from Maya and webhooks from Freemius share the same API Gateway and Lambda function within each environment. This simplifies the infrastructure because I do not need to manage multiple Lambda functions with different configurations and responsibilities.

However, both workloads use the same execution capacity. If all Lambda capacity is occupied by requests from Maya, a purchase webhook from Freemius may not be processed. This is known as **resource contention**, which occurs when several workloads compete for the same resource capacity.

### Workload Isolation with Bulkhead Pattern

Another option is to separate the Lambda function processing Freemius webhooks from the Lambda function handling Maya licensing requests. By allocating reserved concurrency separately to each Lambda function, an increase in requests from Maya would not directly consume the execution capacity allocated to webhooks. This approach is known as the **Bulkhead Pattern**. Although it offers better isolation at the compute layer, API Gateway and DynamoDB can still be shared dependencies that need to be considered.

Given the current transaction scale of AD Skin Tool, I chose to retain the shared infrastructure and evaluate the need for workload isolation based on traffic conditions after the product is released to the market.

<details class="architecture-diagram" open>
<summary><strong>Shared Infrastructure vs Bulkhead Pattern</strong>: <em>The concurrency allocation of 3 and 2 is illustrative only. The Bulkhead Pattern has not been implemented, and API Gateway and DynamoDB remain shared dependencies.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/shared-vs-bulkhead.svg" >}}
</details>

## Decision

I am retaining the existing architecture, focusing on monitoring, client-side failure handling and recovery mechanisms before making changes to infrastructure capacity or structure.

### Monitoring and Observability

I use CloudWatch Logs to trace what happens during each request, while CloudWatch Metrics helps me understand the condition of the backend over time.

CloudWatch Alarms are used to flag conditions in which a metric reaches a defined threshold. Each environment currently has three alarms: Lambda Errors, Lambda Throttles and API Gateway 5xx. All three use a threshold of at least one occurrence within a five-minute period. Using different metrics is important because not every failure is visible through Lambda Errors. For example, when Lambda handles a Freemius API failure and returns HTTP 500, the Lambda execution may complete normally even though the request has failed from the customer's perspective.

### Client-initiated Validation

I use a pull approach, where Maya determines when online validation is needed based on the information stored in the signed entitlement. AWS does not need to contact customer devices or run a scheduled validation every seven days.

If online validation encounters a temporary disruption, customers with a valid signed entitlement can continue using AD Skin Tool within the defined offline access limit. Maya will retry when the next licensing check is triggered after a one-hour retry cooldown, or when the customer manually selects **Retry Now**. This approach is known as **graceful degradation**, the ability of a system to retain some or all of the functionality that can still operate when a dependency fails. Access remains limited by the entitlement's validity period and is not granted if the backend has already stated that the licence is no longer valid.

<details class="architecture-diagram" open>
<summary><strong>Client-initiated Validation</strong>: <em>Validation is triggered by client activity, not by a scheduler in AWS. An invalid entitlement or one that has reached hard expiry does not grant offline access.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/client-initiated-validation.svg" >}}
</details>

### Timeout and Capacity Management

In the current configuration, Maya uses a network timeout of eight seconds, Lambda has an execution timeout of ten seconds, and API Gateway has an integration timeout of eleven seconds. I have retained these settings because licensing operations generally took around one to two seconds in the tests carried out so far.

Production also uses an API Gateway rate limit of five requests per second, a burst limit of ten and Lambda reserved concurrency of five. These settings help limit resource usage, but they do not mean that every incoming request can be processed immediately. I will use monitoring results and concurrent load testing to determine whether these settings remain suitable as customer numbers grow.

## Consequences

By retaining the shared infrastructure, I can manage the licensing backend without adding Lambda functions, queues or workers that are not yet needed. Customers with a valid entitlement also do not have to lose access to the tool simply because of a temporary connectivity issue, provided they remain within the offline access limit.

However, this approach has limitations. Lambda capacity is shared between Maya requests and Freemius webhooks, so increased traffic from one workload can affect the other. Maya may also stop waiting for a response while the backend is still completing a request.

The current monitoring helps identify certain failure conditions, but it does not cover every possible issue. CloudWatch Alarms are not yet connected to an automatic notification mechanism, so their status still needs to be monitored directly.

## Mitigation Plan

One of the most important situations I need to anticipate is when a customer has completed a payment through Freemius, but the webhook fails to process and the licence is not recorded in DynamoDB. In this situation, the customer does not need to purchase the tool again. I can check the payment status and webhook delivery in Freemius, trace the failure through CloudWatch and resend the event after the issue has been resolved. The idempotency mechanism described in ADR-004 allows the event to be processed again without causing unintended data changes if the original transaction had already succeeded.

<details class="architecture-diagram" open>
<summary><strong>Payment Successful, License Not Provisioned</strong>: <em>Resending a failed webhook allows recovery without asking the customer to pay again.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/payment-recovery.svg" >}}
</details>

As customer numbers grow, I will monitor Lambda concurrent executions, throttling, execution duration and API Gateway errors to understand the condition of the backend. If I observe recurring increases in latency or throttling, I will carry out capacity testing in Development before adjusting the Production configuration.

If capacity adjustments are no longer sufficient to prevent Maya requests from interfering with webhook processing, I will consider the Bulkhead Pattern, while SQS could be an alternative if buffering and a more independent recovery mechanism are needed in the future.

## Verification

To understand how the licensing backend behaves, I tested activation, online validation and use of the tool during connectivity disruptions. The timeout configuration, CloudWatch Alarms and retry mechanism were also reviewed through the source code and infrastructure configuration.

The results of these tests provide an indication of how the system behaves under normal usage. However, I have not yet carried out concurrent load testing or comprehensive simulations of Production failures. For this reason, decisions about increasing capacity will be based on further monitoring and testing, rather than assumptions about customer numbers alone.

{{< adr-pager >}}
