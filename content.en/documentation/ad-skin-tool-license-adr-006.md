---
title: "ADR-006: Monitoring, Failure Handling & Reliability"
translationKey: "ad-skin-tool-license-adr-006"
summary: "Monitoring, failure recovery, client-side validation and capacity planning for the licensing backend."
description: "Monitoring, failure recovery, client-side validation and capacity planning for the licensing backend."
date: 2026-12-07T20:26:46+11:00
lastmod: 2026-12-16T18:28:27+11:00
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

When designing the AD Skin Tool licensing backend, I want to make sure the system works well under normal conditions, but also understand how it responds to failures, how those failures can be detected and how the service can be restored.

## Decision Drivers

- Maintain visibility into the health and failures of the licensing backend.
- Preserve customer access during temporary disruptions.
- Ensure that failed purchase transactions can be recovered.
- Understand infrastructure capacity limits before customer numbers grow.
- Avoid introducing operational complexity that is not yet needed.

## Options Considered

### Shared Infrastructure

Currently, requests from Maya and webhooks from Freemius share the same API Gateway and Lambda function within each environment. This simplifies the infrastructure because I do not need to manage multiple Lambda functions with different configurations and responsibilities.

However, both workloads use the same execution capacity. If Maya requests consume all available Lambda capacity, a purchase webhook from Freemius may go unprocessed. This is known as **resource contention**, which occurs when multiple workloads compete for the same resources.

### Workload Isolation with Bulkhead Pattern

Another option is to separate the Lambda function processing Freemius webhooks from the Lambda function handling Maya licensing requests. With separate reserved concurrency allocations for each Lambda function, an increase in Maya requests would not directly consume the execution capacity reserved for webhooks. This approach is known as the **Bulkhead Pattern**. Although it offers better isolation at the compute layer, API Gateway and DynamoDB can still be shared dependencies that need to be considered.

Given the current transaction volume of AD Skin Tool, I chose to keep the shared infrastructure and assess the need for workload isolation based on traffic after the product's commercial release.

<details class="architecture-diagram" open>
<summary><strong>Shared Infrastructure vs Bulkhead Pattern</strong>: <em>The concurrency allocation of 3 and 2 is illustrative only. The Bulkhead Pattern has not been implemented, and API Gateway and DynamoDB remain shared dependencies.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/shared-vs-bulkhead.svg" >}}
</details>

## Decision

I am keeping the existing architecture and focusing on monitoring, client-side failure handling and recovery mechanisms before making changes to infrastructure capacity or structure.

### Monitoring and Observability

I use CloudWatch Logs to trace what happens during each request, while CloudWatch Metrics helps me understand the health of the backend over time.

CloudWatch Alarms flag when a metric reaches a defined threshold. Each environment currently has three alarms: Lambda Errors, Lambda Throttles and API Gateway 5xx. All three use a threshold of at least one occurrence within a five-minute period. Tracking these metrics separately is important because Lambda Errors does not capture every failure. For example, if Lambda handles a Freemius API failure and returns HTTP 500, the function may complete normally even though the request has failed from the customer's perspective.

### Client-initiated Validation

I use a pull approach in which Maya determines when online validation is needed based on the information stored in the signed entitlement. AWS does not need to contact customer devices or schedule validation every seven days.

If online validation is temporarily disrupted, customers with a valid signed entitlement can continue using AD Skin Tool within the defined offline access limit. Maya will retry the next time a licensing check is triggered after a one-hour retry cooldown, or when the customer manually selects **Retry Now**. This approach is known as **graceful degradation**, the ability of a system to continue providing some or all of its functionality where possible when a dependency fails. Access remains limited by the entitlement's validity period and is denied if the backend has already indicated that the licence is no longer valid.

<details class="architecture-diagram" open>
<summary><strong>Client-initiated Validation</strong>: <em>Validation is triggered by client activity, not by a scheduler in AWS. An invalid entitlement or one that has reached hard expiry does not grant offline access.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/client-initiated-validation.svg" >}}
</details>

### Timeout and Capacity Management

In the current configuration, Maya uses a network timeout of eight seconds, Lambda has an execution timeout of ten seconds, and API Gateway has an integration timeout of eleven seconds. I have kept these settings because licensing operations generally took around one to two seconds in the tests so far.

Production also uses an API Gateway rate limit of five requests per second, a burst limit of ten and Lambda reserved concurrency of five. These settings help limit resource usage, but they do not mean that every incoming request can be processed immediately. I will use monitoring results and concurrent load testing to determine whether these settings remain suitable as customer numbers grow.

## Consequences

By retaining the shared infrastructure, I can manage the licensing backend without adding Lambda functions, queues or workers that are not yet needed. Customers with a valid entitlement can also continue using the tool during a temporary connection issue, provided they remain within the offline access limit.

However, this approach has limitations. Lambda capacity is shared between Maya requests and Freemius webhooks, so increased traffic from one workload can affect the other. Maya may also stop waiting for a response while the backend is still completing a request.

The current monitoring helps identify certain failures, but it does not cover every possible issue. CloudWatch Alarms are not yet configured to send automatic notifications, so their status still needs to be checked manually.

## Mitigation Plan

One of the most important scenarios I need to prepare for is a customer completing a payment through Freemius, but the webhook failing to process, leaving the licence unrecorded in DynamoDB. In this situation, the customer does not need to purchase the tool again. I can check the payment status and webhook delivery in Freemius, trace the failure through CloudWatch and resend the event after the issue has been resolved. The idempotency mechanism described in ADR-004 allows the event to be processed again without causing unintended data changes if the original transaction had already succeeded.

<details class="architecture-diagram" open>
<summary><strong>Payment Successful, License Not Provisioned</strong>: <em>Resending a failed webhook allows recovery without asking the customer to pay again.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-006/payment-recovery.svg" >}}
</details>

As customer numbers grow, I will monitor Lambda concurrent executions, throttling, execution duration and API Gateway errors to understand the health of the backend. If I see recurring increases in latency or throttling, I will run capacity tests in Development before adjusting the Production configuration.

If capacity adjustments are no longer sufficient to prevent Maya requests from interfering with webhook processing, I will consider the Bulkhead Pattern, while SQS could be an alternative if buffering and a more independent recovery mechanism are needed in the future.

## Verification

To understand how the licensing backend behaves, I tested licence activation, online validation and how the tool works during connection issues. The timeout configuration, CloudWatch Alarms and retry mechanism were also checked against the source code and infrastructure configuration.

The test results give me an idea of how the system behaves under normal use. However, I have not yet conducted concurrent load testing or comprehensive simulations of Production failures. Decisions about increasing capacity will therefore be based on further monitoring and testing, rather than assumptions about customer numbers alone.

{{< adr-pager >}}
