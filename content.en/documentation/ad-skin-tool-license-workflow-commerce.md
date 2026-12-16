---
title: "AD Skin Tool: Commerce Integration"
translationKey: "ad-skin-tool-license-workflow-commerce"
summary: "Purchases, webhook authentication, licence registration, idempotency and refunds."
description: "Purchases, webhook authentication, licence registration, idempotency and refunds."
date: 2026-12-16T23:06:42+11:00
lastmod: 2026-12-16T23:25:53+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
workflow_number: 2
---

{{< architecture-navigation "workflow" >}}

{{< workflow-pager >}}

## Purchase Event

When a customer clicks **Buy License**, AD Skin Tool opens the Freemius checkout page in the browser, so the entire payment process takes place in Freemius without directly involving AWS.

Once payment is successful, Freemius issues a license key to the customer and sends a webhook with the `payment.created` event to the following endpoint:

```text
POST /v1/webhooks/freemius
```

API Gateway receives the request and forwards it to Lambda. The webhook includes information such as the event ID, product ID, payment ID, license ID and payment environment.

## Webhook Authentication

Before processing purchase information, Lambda needs to verify that the request comes from a party that holds the webhook signing secret. Freemius uses the Product Secret Key to generate an HMAC-SHA256 digest from the raw request body and includes the result in the `x-signature` HTTP header. Lambda retrieves the same secret from SSM Parameter Store and calculates the HMAC-SHA256 digest of the received request body.

```python
expected_digest = hmac.digest(
    secret.encode("utf-8"),
    raw_body,
    "sha256",
)

if not hmac.compare_digest(
    expected_digest,
    supplied_digest,
):
    raise InvalidWebhookSignatureError()
```

If the two digests match, Lambda proceeds to read the JSON payload. Requests with an invalid signature are rejected before Lambda accesses any licensing data in DynamoDB or through the Freemius API.

## Environment Verification

Development and Production have separate webhook endpoints, but both can receive events from the same Freemius product. Lambda therefore distinguishes transactions based on the payment environment in the verified webhook.

| Payment environment | AWS Environment |
| --- | --- |
| `1` (Sandbox) | Development |
| `0` (Live) | Production |

For example, when I simulate a purchase through Freemius Sandbox, Production may receive the same webhook as Development. In this case, Production returns HTTP 200 with the outcome `IGNORED_ENVIRONMENT` without making any changes to DynamoDB.

## License Registration

The `payment.created` webhook provides the license ID that Lambda uses to retrieve license information through the Freemius API. Before making that request, Lambda checks whether the event has already been processed. To access the Freemius API, Lambda uses the API bearer token stored in SSM Parameter Store and calls the following endpoint:

```text
GET /v1/products/{product_id}/licenses/{license_id}.json
```

Lambda then checks the product ID, plan ID, payment environment and license status against the required conditions. If the purchase meets those conditions, the license key obtained from Freemius is converted into a SHA-256 digest before being stored in DynamoDB.

```python
key = license_key.strip()
key_hash = hashlib.sha256(
    key.encode("utf-8")
).hexdigest()
```

This approach means AWS does not need to store the original license key in DynamoDB.

<details class="architecture-diagram" open>
<summary><strong>Purchase Ingestion Workflow</strong> <em>(Purchase registration flow from Freemius to AWS)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/workflow/purchase-ingestion.svg" >}}
</details>

## Atomic Write and Idempotency

Each successfully processed purchase creates three records in DynamoDB.

| Record | Responsibility |
| --- | --- |
| `WEBHOOK` | Records the processed event. |
| `LICENSE` | Stores license information and status. |
| `KEY_LOOKUP` | Maps the license key digest to the license record. |

All three records are written in a single `TransactWriteItems` operation, ensuring that either all changes succeed together or no changes are made.

Freemius may send the same webhook more than once, so Lambda uses the event ID and transaction information stored in the `WEBHOOK` record to identify duplicate events. If the event has already been processed successfully, Lambda returns HTTP 200 with the outcome `DUPLICATE` without recording the purchase again. Conditional writes also ensure that two webhooks received concurrently do not result in inconsistent data changes.

## Refund and License Revocation

When a refund occurs, Freemius sends a `payment.refund` event through the same endpoint. Lambda then uses the Freemius API to verify the relationship between the purchase and refund transactions, including the payment amount, tax and license status. This check is necessary because not every refund results in license revocation. For example, Freemius may issue a refund to correct a tax amount without cancelling the customer's license.

If a full refund and license cancellation are confirmed, Lambda changes the license status in DynamoDB to `REVOKED` and records the webhook in the same transaction. If a purchase webhook for the same license arrives after the refund has been successfully processed, the `REVOKED` status is preserved.

The status change is not sent directly to the Maya client, so the client only becomes aware that the license has been revoked when it performs online validation.

## Failure and Recovery

If the Freemius API or DynamoDB encounters a failure before the transaction is successfully stored, Lambda returns an error response so that webhook delivery can be retried. However, if the transaction has been stored successfully but Freemius does not receive the response, the retried webhook will be recognized as a duplicate event.

CloudWatch logs the event ID, request ID and processing outcome for tracing purposes without logging license keys or sensitive credentials.

## Development Verification

Tests using Freemius Sandbox on 19 and 21 November 2026 produced the following results:

| Scenario | Observed result |
| --- | --- |
| Successful purchase | `PURCHASE_RECORDED` |
| Webhook redelivery | `DUPLICATE` |
| Sandbox event received by Production | `IGNORED_ENVIRONMENT` |
| Full refund with license cancellation | `LICENSE_REVOKED` |
| Maya validation after revocation | HTTP 403 |

These tests verified purchases, license registration, duplicate event handling, environment separation and refunds through Freemius Sandbox. Live customer payment transactions and all possible chargeback scenarios have not been confirmed in the test documentation.

The reasoning behind this approach and its implications are explained in [ADR-004](/en/documentation/ad-skin-tool-license-adr-004/).

{{< workflow-pager >}}
