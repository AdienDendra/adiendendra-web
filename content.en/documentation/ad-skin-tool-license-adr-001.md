---
title: "ADR-001: Use API Gateway and Lambda for the Licensing Backend"
translationKey: "ad-skin-tool-license-adr-001"
summary: "Why I chose API Gateway HTTP API and AWS Lambda, including compute alternatives, implications and mitigation."
description: "Why I chose API Gateway HTTP API and AWS Lambda, including compute alternatives, implications and mitigation."
date: 2026-12-03T23:50:54+11:00
lastmod: 2026-12-05T22:53:21+11:00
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

As explained in the Overview, all skin weighting operations in AD Skin Tool run locally in Autodesk Maya. The cloud backend, on the other hand, is needed to receive webhooks from Freemius, handle trials, licence activation, validation and deactivation, and provide information about the latest release.

Imagine an hour goes by without any purchases or licence activations. Customers working in Maya do not need the cloud backend to smooth or mirror skin weights. In that situation, do I really need to keep an application server running?

The idea behind the AD Skin Tool workload is to keep it request-driven and short-lived. The backend only needs to work when it receives a request, and the licensing logic does not require a continuously running application process.

In the early stages of the commercial release, I cannot accurately predict customer numbers or traffic distribution. An architecture that serves requests on demand without requiring permanently allocated compute capacity is therefore more than sufficient.

<details class="architecture-diagram" open>
<summary><strong>Workload Characteristics</strong>: <em>The characteristics of the AD Skin Tool workload that guide the choice of compute service.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/workload-characteristics.svg" >}}
</details>

## Decision Drivers

- A request-driven, short-lived workload.
- No need for a continuously running application server.
- Traffic that is difficult to predict and unlikely to be constant.
- Compute costs proportional to usage.
- Minimal server management and operational complexity.
- Support for HTTP routing, throttling and monitoring.

## Options Considered

### Amazon EC2

Amazon EC2 gives me the flexibility to choose the operating system, runtime, compute capacity and server configuration.

With EC2, I could run the licensing backend as a Python application server that receives HTTP requests. However, I would also need to manage the operating system, security patching, the application process and recovery if that process fails.

If traffic increases or an instance experiences a problem, I would need to consider Auto Scaling, a load balancer and an availability strategy appropriate to the system's needs. Keeping an instance ready to receive requests means that compute capacity remains running even when no customers are using the licensing backend.

The control EC2 offers is particularly useful when an application requires a specific runtime or system configuration. At present, however, the AD Skin Tool licensing backend does not have a strong enough requirement to justify that approach.

### Amazon ECS with AWS Fargate

Amazon ECS allows applications to run in containers. The benefit of using AWS Fargate is that I would not need to manage the EC2 instances on which those containers run.

I would still need to prepare a container image, store it in a container registry, define the task configuration and manage the deployment and lifecycle of the application.

To keep an HTTP backend available, I would also need to maintain a container task ready to receive requests or provide another mechanism to start tasks when needed.

This approach would be worth considering if the licensing backend required a more complex runtime, had many dependencies or needed to run long-running processes.

At present, the AD Skin Tool backend uses Python and the AWS SDK to perform relatively short licensing operations. Containerisation would introduce additional components and deployment steps whose benefits do not yet justify the added complexity for this tool.

### AWS Lambda

AWS Lambda allows me to run the licensing logic as a function without directly managing an application server.

When a request arrives, Lambda runs the Python code to process it, interacts with the necessary AWS services and returns a response.

After the invocation completes, AWS may retain the execution environment for subsequent requests or terminate it when it is no longer needed.

With the on-demand model I use, Lambda compute costs are based on request volume and execution duration rather than the time an application server is kept running and ready to receive requests.

These characteristics are better suited to the relatively lightweight AD Skin Tool workload, which does not yet have a consistent traffic pattern.

<details class="architecture-diagram" open>
<summary><strong>Compute Lifecycle Comparison</strong>: <em>A comparison of the compute lifecycle for EC2 and ECS/Fargate with an HTTP server kept ready to receive requests, and Lambda operating on demand. This is an illustration, not a performance benchmark.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/compute-lifecycle-comparison.svg" >}}
</details>

### Lambda Function URL and Amazon API Gateway

Lambda can receive HTTP requests through a Function URL without API Gateway, which would allow me to remove one component from the architecture.

However, AD Skin Tool has several types of operations accessed through different HTTP routes. I want HTTP routing, throttling and access logging to have their own layer, separate from the licensing logic running in Lambda.

API Gateway also gives me the flexibility to change the routing later if part of the workload needs to move to a different Lambda function.

I chose HTTP API over REST API because routing, Lambda integration, throttling and monitoring meet the current requirements. Additional REST API features such as response caching and usage plans are not yet needed.

<details class="architecture-diagram" open>
<summary><strong>Lambda Function URL vs API Gateway</strong>: <em>A comparison of Lambda Function URL and API Gateway, with six routes connected to a single Lambda function in each environment.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-001/http-entry-point-comparison.svg" >}}
</details>

## Decision

I chose Amazon API Gateway HTTP API and AWS Lambda as the HTTP entry point and compute service for the AD Skin Tool licensing backend.

API Gateway receives HTTP requests from Freemius and the Maya client, then forwards them to Lambda through a synchronous integration.

Lambda uses Python 3.12 with handler.lambda_handler as its entry point to determine which licensing logic to execute based on the HTTP method and path received.

Currently, all routes in each environment use a single Lambda function. I chose a shared function because the workload is still relatively simple and does not yet require separate compute capacity for each operation.

## Consequences

With this approach, I do not need to manage an operating system, application server or container infrastructure directly. The backend can also be deployed as a Python deployment package using AWS CDK.

As a result, I do not have the same level of control over the runtime as I would with EC2 or containers. Lambda can also experience a cold start when a new execution environment needs to be prepared, adding latency to some requests.

The backend also has execution timeout and concurrency limits, while API Gateway applies throttling. If incoming requests exceed the available capacity, they may be rejected even when the licensing logic itself is working correctly.

The architecture also depends on AWS managed services and their integration model.

## Mitigation Plan

### Request Timeout and Cold Start

Maya currently uses a network timeout of 8 seconds, Lambda has an execution timeout of 10 seconds, and API Gateway has an integration timeout of 11 seconds. Licensing requests run through a background worker in Maya so that communication with the backend does not block the Maya main thread.

If online validation encounters a temporary problem, customers who still have a valid signed entitlement can continue using AD Skin Tool within the offline access policy.

This does not mean that all failed requests can be ignored. Starting a trial and activating a licence for the first time still require a successful response from the backend. Maya may also stop waiting for a response while Lambda is still processing the request.

### Capacity and Throttling

Production currently uses an API Gateway rate limit of 5 requests per second, a burst limit of 10 and Lambda reserved concurrency of 5. These values are operational guardrails for the early stages of the product, not the result of concurrent load testing or calculations based on peak customer traffic.

As customer numbers grow, I will evaluate request rates, execution duration, concurrency, latency and error rates before adjusting these settings.

Timeouts, throttling, monitoring and recovery are discussed in more detail in ADR-006.

### Changes in Workload Characteristics

I chose Lambda based on the current requirements of AD Skin Tool, not because every workload should always use a serverless function.

If the backend eventually requires long-running processes, a persistent application server or greater runtime control, I will reassess alternatives such as Amazon ECS with AWS Fargate or Amazon EC2.

## Verification

The configuration of API Gateway, Lambda, HTTP routes, execution timeout and reserved concurrency can be reviewed in the infrastructure code used to build the licensing backend.

In the functional testing I have carried out, licensing requests generally take around 1 to 2 seconds from end to end.

However, these tests do not yet represent concurrent requests or peak traffic. The current configuration therefore still needs to be evaluated against actual product usage.

{{< adr-pager >}}
