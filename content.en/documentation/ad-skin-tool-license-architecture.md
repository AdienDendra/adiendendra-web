---
title: "AD Skin Tool: Licensing Architecture"
translationKey: "ad-skin-tool-license-architecture"
summary: "An overview of the serverless architecture behind AD Skin Tool's licensing system, from the customer experience to the integration of Freemius and AWS."
description: "The licensing architecture of AD Skin Tool in Autodesk Maya, covering the trial, full licence, offline access, Freemius, AWS and the separation of Development and Production environments."
date: 2026-10-07T20:05:00+11:00
lastmod: 2026-12-13T23:13:28+11:00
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

Before discussing the cloud architecture I built for AD Skin Tool, it is worth understanding how the tool works and the problem it is intended to solve.

AD Skin Tool is a tool for managing skin weights on 3D characters in Autodesk Maya.

Imagine a human character with bones and skin. When the arm bends, the skin around the elbow follows the movement of the bones to varying degrees. A similar concept applies to 3D characters, where each point on the geometry (vertex) has a value that determines how much a joint influences its movement. This value is known as a skin weight.

I developed AD Skin Tool to simplify the process of managing skin weights, from binding, editing and smoothing to mirroring and transferring skin weights between objects.

The tool is intended for Rigging Artists, Creature TDs, CG Supervisors, as well as professionals and students involved in character development.

As a commercial product, AD Skin Tool needs not only skin weighting algorithms that work well, but also a purchase and licensing system that is easy for customers to use.

All skin weighting operations run locally in Autodesk Maya. The cloud backend is not involved in calculating character deformation. Instead, it is responsible for managing trials, recording purchases, and handling licence activation, validation and deactivation.

This separation of responsibilities forms the basis for choosing a cloud architecture that meets the needs of AD Skin Tool.

<details class="architecture-diagram" open>
<summary><strong>Application Responsibility</strong> - <em>Separation of concerns between the local application and cloud backend.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/application-responsibility.svg" >}}
</details>

### User Experience & Licensing Policy

From the customer's perspective, I provide two ways to use AD Skin Tool: Free Trial and Full License.

#### Free Trial

Customers can try all the features of AD Skin Tool for 48 hours without purchasing a licence. The trial period does not begin automatically when the tool is opened. It begins when the customer clicks Start 48-Hour Trial.

I wanted to give potential customers the flexibility to decide when they are ready to try the tool.

Once the trial period ends, the main features of AD Skin Tool are locked, and customers can continue using the tool by purchasing a licence.

#### Full License

AD Skin Tool is available through a one time purchase with no subscription. Customers can purchase a licence using the Buy License button, which opens the Freemius checkout page in their browser.

Once payment is successful, the customer receives a licence key, which can be used to activate the tool through the License Window in Autodesk Maya. The key is sent to the email address provided during checkout.

A single licence can be used on up to two active devices. If a customer wants to switch to another computer, they can deactivate the licence on their previous device using Deactivate License.

<details class="architecture-diagram" open>
<summary><strong>AD Skin Tool Licensing Journey</strong> - <em>The process of using AD Skin Tool from the customer's perspective.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/licensing-journey.svg" >}}
</details>

#### Online & Offline Access

As a Creature TD, I understand that an internet connection is not always available while an artist is working. I also do not want features such as smoothing or mirroring skin weights to be interrupted simply because the licensing server is experiencing an issue.

For this reason, AD Skin Tool does not require an internet connection every time a feature is used. Once activation is successful, the verified licence information is stored locally on the customer's computer.

Online licence validation takes place when the tool is used and the seven day validation interval has been reached. If an internet connection or the licensing server is unavailable, the customer can continue using the tool while the local licence remains valid, for up to 30 days from the last successful validation.

Once this limit is reached, an internet connection is required to validate the licence again.

The aim of this approach is to balance the customer's convenience when using the tool with my need to manage licence usage rights securely.

<details class="architecture-diagram" open>
<summary><strong>License Validation Lifecycle</strong> - <em>The licence validation lifecycle and tolerance of connectivity issues.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/validation-lifecycle.svg" >}}
</details>

For more details on using the licensing system from the customer's perspective, see:

[AD Skin Tool License Guide](/en/documentation/ad-skin-tool-license/)

### Freemius & AWS Responsibility

To support AD Skin Tool as a commercial product, I divided the backend responsibilities between two platforms: Freemius for managing sales and Amazon Web Services (AWS) for managing licences.

#### Freemius

Freemius acts as the Merchant of Record (MoR), the party responsible for sales transactions with customers.

Imagine AD Skin Tool being purchased by customers in Australia, Indonesia, Japan or countries across Europe. Each country has different currencies, payment methods and sales tax requirements.

I did not want to build and maintain my own payment system simply to accommodate these requirements.

I chose Freemius because the platform supports several of AD Skin Tool's key requirements:

- International payment processing.
- Sales tax management.
- One time licence purchases without subscriptions.
- Issuing and delivering licence keys to customers.
- Coupons and discounts for promotions.
- A Sandbox environment for testing.
- Integration with an external backend through APIs and webhooks.

When payment is successful, Freemius issues a licence key to the customer and sends purchase information to AWS through a webhook, a mechanism that allows systems to notify each other automatically when an event occurs.

#### Amazon Web Services (AWS)

My initial reason for choosing AWS was quite pragmatic. I was learning about cloud architecture and wanted to explore it through a real implementation, rather than just building simulations or following tutorials.

However, because AD Skin Tool is a product that customers will use, the choice of backend also needs to take into account system requirements, security, operational costs and ease of maintenance.

Freemius already provides a licensing system. However, I chose to manage AD Skin Tool's licensing logic independently in AWS so that I could retain control over how the tool is used.

Imagine a customer using a single licence on a computer at the studio and a personal computer at home. I need to know how many devices are still active, how customers can switch between devices, and how a licence can still be verified when an internet connection is unavailable.

I also wanted the trial mechanism, the limit of two active devices, the seven day validation interval and offline access of up to 30 days to be managed within a single licensing system under my control.

With this approach, Freemius is responsible for sales transactions and issuing licence keys, while AWS becomes the primary source of information about licence status and the customer's right to use AD Skin Tool on their devices.

<details class="architecture-diagram" open>
<summary><strong>Commerce &amp; Licensing Responsibility</strong> - <em>The division of responsibilities between Freemius as the commerce platform and AWS as the licensing backend.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/commerce-licensing.svg" >}}
</details>

As a consequence, I need to ensure that purchase information in Freemius remains consistent with licence status in AWS. I am also responsible for the security, reliability and maintenance of the licensing backend.

<details class="architecture-diagram" open>
<summary><strong>From Purchase to License Activation</strong> - <em>The relationship between purchase transactions, licence registration and AD Skin Tool activation. A conceptual flow, not a guaranteed delivery sequence.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/purchase-activation.svg" >}}
</details>

To meet these requirements, I chose a serverless architecture so that the backend could handle requests when needed without having to run and maintain an application server continuously.

The choice of each AWS service, the alternatives I considered and the consequences of those decisions will be discussed further in the Architecture Decisions section.

### High-level Architecture

After defining the product requirements and dividing responsibilities between Freemius and AWS, I built a serverless architecture that connects the purchase process with the use of AD Skin Tool in Autodesk Maya.

At a high level, there are three main communication paths:

- Freemius ↔ AWS, for recording purchases and synchronising licences.
- Maya Trial ↔ AWS, for registering free trials.
- Maya License ↔ AWS, for licence activation, validation and deactivation.

All three paths use Amazon API Gateway as the HTTP entry point into AWS. Requests are then forwarded to AWS Lambda, which executes the licensing logic according to the type of request received.

Lambda interacts with several AWS services to read and store licence data, retrieve sensitive information, and issue proof of the right to use the tool that can be verified locally by Maya.

Each AWS service has a different responsibility, but they work together within a single licensing system.

<details class="architecture-diagram" open>
<summary><strong>Overall System Architecture</strong> - <em>The high-level architecture of AD Skin Tool for a single environment.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/system-architecture.svg" >}}
</details>

#### AWS Service Responsibility

| AWS Service | Responsibility in AD Skin Tool |
| --- | --- |
| **Amazon API Gateway** | Receives and forwards HTTP requests. |
| **AWS Lambda** | Runs the Python code that handles the licensing logic. |
| **Amazon DynamoDB** | Stores trial, licence, device and webhook data. |
| **SSM Parameter Store** | Stores sensitive information required by the backend. |
| **AWS KMS** | Digitally signs proof of licence usage rights. |
| **AWS IAM** | Manages access permissions for AWS resources. |
| **Amazon CloudWatch** | Monitors system activity, performance and failures. |
| **AWS CDK & CloudFormation** | Defines and provisions infrastructure through code. |

#### Development & Production Environment

I divided the AWS infrastructure into two environments: Development (Dev) and Production (Prod). Both are within the same AWS account and region, Sydney (ap-southeast-2), but use separate resources.

Here is a simple example of why this separation matters. After releasing AD Skin Tool, I may want to update the licence activation mechanism or debug an issue experienced by a customer. In these situations, I need an environment where I can test changes without affecting existing customer licence data. Freemius supports this through its Sandbox mode, which the Development environment uses to simulate purchases without real payment transactions.

Once testing in Development is complete, I can release changes to Production, where Freemius handles real payment transactions and AWS manages the customer's use of the licence.

Both environments are built from a single infrastructure definition using the AWS Cloud Development Kit (CDK), with different configurations to meet the needs of each environment.

This approach gives me the freedom to develop and test changes in Development before deploying them to Production.

<details class="architecture-diagram" open>
<summary><strong>Development &amp; Production Environment</strong> - <em>Two environments sharing the same infrastructure code, but with separate AWS resources and licensing data.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/dev-prod-environment.svg" >}}
</details>

In the Architecture Decisions section, I will discuss why I chose each service, the alternatives I considered, and the consequences and risks of those architectural decisions.
