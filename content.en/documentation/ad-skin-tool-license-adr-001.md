---
title: "ADR-001: Use API Gateway and Lambda for the Licensing Backend"
translationKey: "ad-skin-tool-license-adr-001"
summary: "Why I chose API Gateway HTTP API and AWS Lambda, the compute alternatives I considered, and the trade-offs and mitigation measures."
description: "Why I chose API Gateway HTTP API and AWS Lambda, the compute alternatives I considered, and the trade-offs and mitigation measures."
date: 2026-12-03T23:50:54+11:00
lastmod: 2026-12-14T22:22:59+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 1
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

As I explained in the Overview, all skin weighting operations in AD Skin Tool run locally in Autodesk Maya. I use the cloud backend to receive webhooks from Freemius, manage trials and licence activation, validation and deactivation, and provide information about the latest release.

Imagine an hour goes by without a single purchase or licence activation. Customers working in Maya do not need the cloud backend to smooth or mirror skin weights. In that situation, do I really need to keep an application server running?

From the outset, I designed the AD Skin Tool licensing workload to be request-driven and short-lived. The backend only needs to run when a request arrives, so the licensing logic does not rely on a continuously running application process.

At this early stage of the commercial release, I cannot accurately predict how many customers I will have or how traffic will be distributed. An architecture that can handle requests on demand without keeping compute capacity permanently allocated is therefore more than sufficient.

<details class="architecture-diagram" open>
<summary><strong>Workload Characteristics</strong> - <em>The characteristics of the AD Skin Tool workload that informed my choice of compute service.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/workload-characteristics.svg" >}}
</details>

## Decision Drivers

- A request-driven, short-lived workload.
- No requirement for a continuously running application server.
- Unpredictable and potentially irregular traffic.
- Compute costs proportional to usage.
- Minimal server management and operational complexity.
- Support for HTTP routing, throttling and monitoring.

## Options Considered

### Amazon EC2

Amazon EC2 gives me the flexibility to choose the operating system, runtime, compute capacity and server configuration.

With EC2, I could run the licensing backend as a Python application server that handles HTTP requests. However, I would also be responsible for managing the operating system, applying security patches, managing the application process and recovering from process failures.

If traffic grows or an instance experiences a failure, I would need to consider Auto Scaling, a load balancer and an availability strategy that meets the system's requirements. Keeping an instance ready to accept requests also means keeping compute capacity running, even when no customers are using the licensing backend.

The level of control EC2 offers is particularly useful when an application requires a specific runtime or system configuration. For the AD Skin Tool licensing backend, however, the current requirements do not justify that approach.

### Amazon ECS with AWS Fargate

Amazon ECS allows applications to run in containers. With AWS Fargate, I would not need to manage the underlying EC2 instances.

I would still need to build a container image, store it in a container registry, define the task configuration and manage the application's deployment and lifecycle.

To keep the HTTP backend available, I would also need to maintain a container task ready to receive requests or have another mechanism in place to start tasks when needed. This approach would be worth considering if the licensing backend required a more complex runtime, had many dependencies or needed to run long-running processes.

The AD Skin Tool backend currently uses Python and the AWS SDK to perform relatively short licensing operations. Containerisation would introduce additional components and deployment steps, but the benefits do not yet justify the added complexity.

### AWS Lambda

AWS Lambda allows me to run the licensing logic as a function without having to manage an application server directly.

When a request arrives, Lambda runs the Python code to process it, interacts with the AWS services it needs and returns a response. Once the invocation completes, AWS may retain the execution environment for subsequent requests or terminate it when it is no longer needed.

Under the on-demand model I use, Lambda compute costs depend on the number of requests and their execution duration, rather than how long an application server is kept running and ready to accept requests. This model is a better fit for the relatively lightweight AD Skin Tool workload, which does not yet have a consistent traffic pattern.

<details class="architecture-diagram" open>
<summary><strong>Compute Lifecycle Comparison</strong> - <em>A comparison of the compute lifecycle of EC2 and ECS/Fargate, where an HTTP server is kept ready to accept requests, and Lambda running on demand. This is an illustration, not a performance benchmark.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/compute-lifecycle-comparison.svg" >}}
</details>

### Lambda Function URL and Amazon API Gateway

Lambda can receive HTTP requests directly through a Function URL without API Gateway. This would allow me to remove one component from the architecture. However, AD Skin Tool exposes several types of operations through different HTTP routes. I wanted to keep HTTP routing, throttling and access logging separate from the licensing logic running in Lambda. API Gateway also gives me the flexibility to change the routing later if part of the workload needs to move to a different Lambda function.

I chose HTTP API over REST API because routing, Lambda integration, throttling and monitoring are sufficient for the current requirements. I do not yet need additional REST API features such as response caching and usage plans.

<details class="architecture-diagram" open>
<summary><strong>Lambda Function URL vs API Gateway</strong> - <em>A comparison of Lambda Function URL and API Gateway, with six routes connected to a single Lambda function in each environment.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/http-entry-point-comparison.svg" >}}
</details>

## Decision

I chose Amazon API Gateway HTTP API as the HTTP entry point and AWS Lambda as the compute service for the AD Skin Tool licensing backend. In this architecture, API Gateway receives HTTP requests from Freemius and the Maya client and forwards them to Lambda through a synchronous integration.

Lambda runs Python 3.12 with `handler.lambda_handler` as its entry point. The incoming HTTP method and path determine which licensing logic is executed. All routes in each environment currently use a single Lambda function. I chose a shared function because the workload is still relatively simple and does not yet require separate compute capacity for each operation.

## Consequences

With this approach, I do not need to manage the operating system, application server or container infrastructure directly. I can also deploy the backend as a Python deployment package using AWS CDK.

The trade-off is that I have less control over the runtime than I would with EC2 or containers. Lambda can also experience a cold start when a new execution environment is created, adding latency to some requests.

The backend also has execution timeout and concurrency limits, while API Gateway applies throttling. If incoming requests exceed the available capacity, they may be rejected even when the licensing logic is working correctly. The architecture also depends on AWS managed services and the integration model they provide.

## Mitigation Plan

### Request Timeout and Cold Start

Maya currently uses a network timeout of 8 seconds, Lambda has an execution timeout of 10 seconds, and API Gateway has an integration timeout of 11 seconds. I run licensing requests through a background worker in Maya so that communication with the backend does not block Maya's main thread.

If online validation is temporarily unavailable, customers with a valid signed entitlement can continue using AD Skin Tool in accordance with the offline access policy. However, not every request failure can be tolerated. Starting a trial and activating a licence for the first time still require a successful response from the backend. There is also a possibility that Maya stops waiting for a response while Lambda is still processing the request.

### Capacity and Throttling

In production, the API Gateway rate limit is currently set to 5 requests per second, with a burst limit of 10 and Lambda reserved concurrency of 5. These settings are operational guardrails for the early stages of the product, rather than the result of concurrent load testing or calculations of peak customer traffic.

As customer numbers grow, I will review request rates, execution duration, concurrency, latency and error rates before adjusting these settings.

ADR-006 covers timeouts, throttling, monitoring and recovery in more detail.

### Changes in Workload Characteristics

I chose Lambda based on the current needs of AD Skin Tool, not on the assumption that every workload should run as a serverless function. If the backend eventually requires long-running processes, a persistent application server or greater runtime control, I will reassess alternatives such as Amazon ECS with AWS Fargate or Amazon EC2.

## Verification

The infrastructure code used to build the licensing backend provides a way to verify the API Gateway and Lambda configuration, including HTTP routes, execution timeout and reserved concurrency. In my functional testing, licensing requests generally took around 1 to 2 seconds end to end.

However, that testing did not cover concurrent requests or peak traffic. The current configuration therefore still needs to be evaluated against actual product usage.

{{< adr-pager >}}
