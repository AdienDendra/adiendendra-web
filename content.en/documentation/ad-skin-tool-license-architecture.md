---
title: "AD Skin Tool: Licensing Architecture"
translationKey: "ad-skin-tool-license-architecture"
summary: "An overview of the serverless architecture behind AD Skin Tool's licensing system, from the customer experience to the integration of Freemius and AWS."
description: "The licensing architecture of AD Skin Tool in Autodesk Maya, covering the trial, full licence, offline access, Freemius, AWS and the separation of Development and Production environments."
date: 2026-10-07T20:05:00+11:00
lastmod: 2026-12-14T00:04:32+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

{{< architecture-navigation "overview" >}}

## Overview

### Product Context

Before getting into the cloud architecture I built for AD Skin Tool, it helps to understand how the tool works and what problem it is designed to solve.

AD Skin Tool is designed to manage skin weights on 3D characters in Autodesk Maya.

Imagine a human character with a skeleton and skin. When the arm bends, different areas of the skin around the elbow are influenced by the movement of the bones to different degrees. The same principle applies to 3D characters. Each point on the geometry, known as a vertex, has a weight value that determines how much its movement is influenced by a particular joint. This value is called a skin weight.

AD Skin Tool was developed to simplify skin weight management, from binding, editing and smoothing to mirroring and transferring skin weights between objects. For this reason, the tool is designed for Rigging Artists, Creature TDs, CG Supervisors and other professionals and students involved in character development.

As a commercial product, AD Skin Tool needs more than just skin weighting algorithms that work well. It also needs a purchasing and licensing system that is easy for customers to use. However, to make the tool easier to use, all skin weighting operations run locally in Autodesk Maya. The cloud backend is not involved in character deformation calculations. Instead, it is responsible for managing trials, recording purchases, and handling licence activation, validation and deactivation.

This separation of responsibilities forms the basis for determining which cloud architecture best suits the needs of AD Skin Tool.

<details class="architecture-diagram" open>
<summary><strong>Application Responsibility</strong>: <em>Separation of concerns between the local application and cloud backend.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/application-responsibility.svg" >}}
</details>

### User Experience & Licensing Policy

I give customers two options for using AD Skin Tool: a Free Trial and a Full License.

#### Free Trial

Customers can explore all the features of AD Skin Tool for 48 hours without purchasing a licence. The trial does not start automatically when they open the tool. It only starts when they click Start 48-Hour Trial. I want potential customers to have the flexibility to decide for themselves when the time is right to try the tool.

Once the trial expires, the core features of AD Skin Tool are locked. Customers can unlock them by purchasing a licence.

#### Full License

AD Skin Tool is available as a one-time purchase, with no subscription required. Customers can purchase a licence by clicking Buy License, which takes them to the Freemius checkout page in their browser. Once the payment is complete, customers receive a licence key at the email address they provided during checkout. They can then use this key to activate AD Skin Tool through the License Window in Autodesk Maya.

A single licence can be used on up to two active devices at any given time. If customers want to switch to another computer, they can deactivate the licence on their previous device using Deactivate License.

<details class="architecture-diagram" open>
<summary><strong>AD Skin Tool Licensing Journey</strong>: <em>The process of using AD Skin Tool from the customer's perspective.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/licensing-journey.svg" >}}
</details>

#### Online & Offline Access

As a Creature TD, I understand that internet access is not always available while users are working. I also don't want issues with the licensing server to interrupt the use of AD Skin Tool features such as smoothing or mirroring skin weights.

For this reason, AD Skin Tool does not need to connect to the internet every time a customer uses a feature. Following successful activation, verified licence information is stored locally on their computer.

The tool attempts to validate the licence online when it is used after the seven-day validation interval has elapsed. If the internet connection or licensing server is unavailable, customers can continue using the tool as long as their local licence remains valid, up to a maximum of 30 days from the last successful validation. Once this limit is reached, an internet connection is required to validate the licence again.

This approach aims to strike a balance between making the tool convenient for customers to use and my need to manage licence entitlements securely.

<details class="architecture-diagram" open>
<summary><strong>License Validation Lifecycle</strong>: <em>The licence validation lifecycle and how the system handles connectivity disruptions.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/validation-lifecycle.svg" >}}
</details>

For a more detailed guide to how customers use and manage their licences, see:

[AD Skin Tool License Guide](/en/documentation/ad-skin-tool-license/)

### Freemius & AWS Responsibilities

To support the commercial side of AD Skin Tool, I split the backend responsibilities between two platforms: Freemius handles sales, while Amazon Web Services (AWS) manages licensing.

#### Freemius

Freemius acts as the Merchant of Record (MoR), taking responsibility for sales transactions between the product and its customers.

Imagine customers purchasing AD Skin Tool from Australia, Indonesia, Japan or various European countries. These countries have different currencies, payment methods and sales tax requirements. I didn't want to build and maintain an entire payment system myself just to handle these requirements.

I chose Freemius because it covers several key requirements for AD Skin Tool:

- International payment processing.
- Sales tax management.
- One-time licence purchases without subscriptions.
- Licence key generation and delivery to customers.
- Coupons and discounts for promotions.
- A Sandbox environment for testing.
- External backend integration via APIs and webhooks.

Once a payment is successful, Freemius issues a licence key to the customer and sends the purchase details to AWS via a webhook. A webhook is a mechanism that allows one system to automatically notify another when an event occurs.

#### Amazon Web Services (AWS)

My initial reason for choosing AWS was actually quite pragmatic. I was studying cloud architecture in greater depth and wanted to learn through a real-world implementation, rather than just building simulations or following tutorials.

However, since AD Skin Tool is a product that customers will actually use, my choice of backend also needs to account for system requirements, security, operational costs and maintainability. Freemius already provides its own licensing system. However, I chose to manage AD Skin Tool's licensing logic independently on AWS so that I could retain control over how the tool is used.

Imagine a customer using the same licence on a computer at the studio and a personal computer at home. I need to know how many devices remain active, how customers can switch between devices, and how their licence can still be verified when an internet connection is unavailable. I also want the trial mechanism, the limit of two active devices, the seven-day validation interval and offline access of up to 30 days to be managed within a single licensing system that I oversee.

With this approach, Freemius is responsible for sales transactions and issuing licence keys, while AWS serves as the primary source of information on licence status and customers' entitlements to use AD Skin Tool on their devices.

<details class="architecture-diagram" open>
<summary><strong>Commerce &amp; Licensing Responsibility</strong>: <em>The division of responsibilities between Freemius as the commerce platform and AWS as the licensing backend.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/commerce-licensing.svg" >}}
</details>

As a result, I need to ensure that purchase information in Freemius remains consistent with licence status in AWS. I am also responsible for the security, reliability and maintenance of the licensing backend.

<details class="architecture-diagram" open>
<summary><strong>From Purchase to License Activation</strong>: <em>How purchase transactions, licence records and AD Skin Tool activation relate to one another. This illustrates the conceptual flow rather than a guaranteed sequence of event delivery.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/purchase-activation.svg" >}}
</details>

To meet these requirements, I opted for a serverless architecture that allows the backend to process requests on demand, without the need to run and maintain an application server around the clock.

In the Architecture Decisions section, I will discuss why I chose each AWS service, the alternatives I considered and the implications of those decisions.

### High-level Architecture

After defining the product requirements and establishing how responsibilities are shared between Freemius and AWS, I built a serverless architecture that connects the purchase process with the use of AD Skin Tool in Autodesk Maya.

The architecture consists of three main communication paths:

- Freemius ↔ AWS, for recording purchases and synchronising licences.
- Maya Trial ↔ AWS, for registering free trials.
- Maya License ↔ AWS, for licence activation, validation and deactivation.

Amazon API Gateway serves as the HTTP entry point into AWS for all three communication paths. Incoming requests are forwarded to AWS Lambda, which executes the appropriate licensing logic based on the request type. Lambda interacts with several AWS services to read and store licence data, retrieve sensitive information and issue proof of entitlement that can be verified locally within Maya.

Each AWS service has a distinct responsibility, working alongside the others as part of a unified licensing system.

<details class="architecture-diagram" open>
<summary><strong>Overall System Architecture</strong>: <em>The high-level architecture of AD Skin Tool for a single environment.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/system-architecture.svg" >}}
</details>

#### AWS Service Responsibilities

| AWS Service | Responsibility in AD Skin Tool |
| --- | --- |
| **Amazon API Gateway** | Receives and forwards HTTP requests. |
| **AWS Lambda** | Executes Python code that handles the licensing logic. |
| **Amazon DynamoDB** | Stores trial, licence, device and webhook data. |
| **SSM Parameter Store** | Stores sensitive information required by the backend. |
| **AWS KMS** | Digitally signs proof of licence entitlement. |
| **AWS IAM** | Manages access permissions for AWS resources. |
| **Amazon CloudWatch** | Monitors system activity, performance and failures. |
| **AWS CDK & CloudFormation** | Defines and provisions infrastructure through code. |

#### Development & Production Environments

I separated the AWS infrastructure into two environments: Development (Dev) and Production (Prod). Both operate within the same AWS account and Sydney region (ap-southeast-2), but each has its own set of AWS resources.

Let me give a simple example of why this separation matters. After releasing AD Skin Tool, I may want to update the licence activation mechanism or debug an issue a customer is experiencing. In either case, I need an environment where I can run tests without modifying existing customer licence data. Freemius supports this through its Sandbox mode, allowing me to simulate purchases in Development without processing real payments.

Once testing is complete in Development, I can deploy the changes to Production, where Freemius processes real payments and AWS manages customer licence access. Both environments share a single infrastructure definition written using the AWS Cloud Development Kit (CDK), with separate configurations tailored to each environment.

This approach gives me the freedom to develop and test changes in Development before deploying them to Production.

<details class="architecture-diagram" open>
<summary><strong>Development &amp; Production Environment</strong>: <em>Two environments built from the same infrastructure code, with separate AWS resources and licensing data.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/dev-prod-environment.svg" >}}
</details>

In the Architecture Decisions section, I will walk through the reasoning behind my choice of each service, the alternatives I considered, and the implications and risks of those architectural decisions.
