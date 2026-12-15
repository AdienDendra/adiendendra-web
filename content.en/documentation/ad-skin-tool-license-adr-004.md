---
title: "ADR-004: Authenticate Webhooks and Ensure Idempotent Processing"
translationKey: "ad-skin-tool-license-adr-004"
summary: "Webhook authentication, idempotency and transaction data consistency in the licensing backend."
description: "Webhook authentication, idempotency and transaction data consistency in the licensing backend."
date: 2026-12-06T23:10:26+11:00
lastmod: 2026-12-15T11:37:00+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 4
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

When a customer purchases AD Skin Tool, Freemius sends a webhook to API Gateway. Lambda then processes the purchase information and records the licence in DynamoDB so the customer can activate it in Maya.

In designing this workflow, I focused on three questions:

- How does the backend verify that a webhook genuinely comes from Freemius?
- What happens if the same webhook is received more than once?
- What happens if Lambda successfully records the licence but times out before responding to Freemius?

These questions form the basis for the design of webhook authentication, idempotency and data consistency in the licensing backend.

## Decision Drivers

- Verify the authenticity and integrity of webhooks.
- Prevent unintended data changes caused by processing the same event more than once.
- Maintain consistency between licensing records and webhook processing status.
- Keep recovery mechanisms and operational complexity proportionate to the system's needs.

## Options Considered

### Independent Database Writes

One simple approach is to use GetItem to check whether a webhook has already been processed, then write each item to DynamoDB separately.

However, two Lambda invocations could read the database at almost the same time and both find that the event has not yet been recorded. In addition, if Lambda fails partway through the write process, some data may have been stored while other data has not. Both situations can leave licensing data in an inconsistent state.

### Conditional Writes and Atomic Transactions

DynamoDB supports conditional writes, which allow conditions on an item to be checked when a write takes place. By combining conditional writes with `TransactWriteItems`, multiple data changes can be made within a single transaction. If any condition is not met, the entire transaction is cancelled. This allows the backend to handle duplicate events and concurrent requests without an additional locking mechanism in Python.

### Asynchronous Processing with Amazon SQS

Another option is to use SQS as a queue between the Lambda function receiving webhooks and a Lambda worker. With this approach, Freemius can receive HTTP 200 once the message has been successfully queued, even though the licence has not yet been recorded in DynamoDB.

SQS offers buffering and a more independent retry mechanism. However, I would also need to manage the queue, worker, backlog monitoring and a Dead-Letter Queue. Given the relatively low transaction volume expected for AD Skin Tool, these additional benefits do not yet justify the operational complexity involved.

<details class="architecture-diagram" open>
<summary><strong>Synchronous vs Asynchronous Processing</strong>: <em>The main difference is when Freemius receives an acknowledgement.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-004/sync-async-acknowledgment.svg" >}}
</details>

## Decision

I chose synchronous processing using API Gateway, Lambda and DynamoDB, with HMAC-SHA256 for webhook authentication, and conditional writes and atomic transactions to achieve idempotency.

### Webhook Authentication

Freemius uses the Product Secret Key to generate an HMAC-SHA256 from the webhook payload and sends the result in the `X-Signature` header. Lambda retrieves the same secret from SSM Parameter Store, recalculates the HMAC from the raw request body and compares it with the received signature. If the signatures do not match, the request is rejected before any purchase data is processed. However, even after a webhook has been authenticated, its event type, product and payment environment still need to be checked.

### Retrieving the License Key

In my Sandbox testing, the `payment.created` webhook did not include the licence key required by the licensing backend. For this reason, Lambda uses the License ID it receives to retrieve the licence key through the Freemius License API. Once the licence information has been verified, the backend stores the SHA-256 hash of the licence key rather than the raw key.

<details class="architecture-diagram" open>
<summary><strong>Webhook Processing</strong>: <em>The flow for a valid purchase. Rejection and refund paths are omitted to keep the diagram simple.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-004/webhook-processing.svg" >}}
</details>

### Idempotent Processing

Before processing a purchase, Lambda uses `GetItem` to check whether the event has already been recorded. If the event has already been processed and its references match, Lambda returns HTTP 200 DUPLICATE without processing the purchase again. However, the `GetItem` check alone is not sufficient because two invocations may read the same database state concurrently.

To handle this situation, I use a conditional write on the WEBHOOK marker and TransactWriteItems to record three items atomically:

- WEBHOOK marks the event as processed.
- LICENSE holds the main licence record.
- KEY_LOOKUP allows the licence to be found using the licence key hash.

If the transaction succeeds, all three items are recorded together, whereas if any operation fails to meet its condition, the entire transaction is cancelled. With this approach, the same event can be received repeatedly without causing unintended additional changes. This characteristic is known as idempotency.

<details class="architecture-diagram" open>
<summary><strong>Idempotency and Concurrent Requests</strong>: <em>The illustration assumes Lambda A commits first and both events have the same references.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-004/concurrent-webhook-processing.svg" >}}
</details>

## Consequences

By choosing synchronous processing, I can determine whether the purchase has been successfully recorded in DynamoDB before responding to Freemius. The processing flow is also simpler because it does not require an additional queue or worker.

However, with this approach, response times depend on the speed and availability of the Freemius License API and DynamoDB, while atomic transactions consume more write capacity than standard writes. Given the current transaction volume of AD Skin Tool, I place greater emphasis on data consistency and ease of managing the system.

## Mitigation Plan

One situation I need to anticipate is when Lambda successfully records a licence in DynamoDB but times out before Freemius receives the response. In this situation, data that has already been stored does not need to be written again. When Freemius resends the same webhook, Lambda finds the WEBHOOK marker and returns HTTP 200 DUPLICATE to confirm that the event has already been processed.

The same principle applies to refund handling. The backend needs to ensure that repeated deliveries or the order in which events arrive do not reactivate a licence that has already been revoked.

If the Freemius API or DynamoDB experiences a disruption, CloudWatch helps me trace the failed processing steps. Events that have not been successfully processed can be resent once the issue is resolved.

If transaction volume increases and webhook processing starts timing out more frequently, I will consider using SQS to provide buffering and a more independent retry mechanism.

## Verification

To check that this approach works as expected, I carried out tests using Freemius Sandbox, covering purchases, webhook redelivery and licence revocation through refunds. These tests also helped me identify differences in the types of events Freemius sends when a refund occurs. After adjusting the backend, I successfully ran the automated tests and repeated the webhook tests.

The results give me confidence that authentication, idempotency and data consistency work in the scenarios tested. Live purchase testing and testing across all chargeback scenarios still need to be carried out separately.

{{< adr-pager >}}
