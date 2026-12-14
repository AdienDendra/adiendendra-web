---
title: "ADR-002: Use DynamoDB as the Licensing Database"
translationKey: "ad-skin-tool-license-adr-002"
summary: "Why I chose DynamoDB based on access patterns, single-table design and data consistency."
description: "Why I chose DynamoDB based on access patterns, single-table design and data consistency."
date: 2026-12-05T21:48:17+11:00
lastmod: 2026-12-14T22:00:45+11:00
tags: ["maya", "ad-skin-tool", "licensing", "architecture"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 2
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

## Context

AD Skin Tool needs a database to store trial, licence and device activation data, as well as webhook events from Freemius.

When a customer activates a licence through Autodesk Maya, for example, the backend only needs to answer a few specific questions:

- Is the licence key registered?
- Is the licence still active?
- Is the device already registered?
- How many devices are currently active?

These four questions helped me identify how most of the data in the AD Skin Tool licensing backend would be accessed. The backend does not need to search across different combinations of attributes or perform complex joins. Most of its requirements can be met by looking up, reading and updating data using known identifiers.

The way an application accesses its data is known as an access pattern. This became the basis for my choice of database and the design of the data model.

<details class="architecture-diagram" open>
<summary><strong>Access Pattern</strong> - <em>The access pattern based on licence activation requirements.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/access-pattern.svg" >}}
</details>

## Decision Drivers

- Data access based on known identifiers.
- Data consistency when multiple requests arrive concurrently.
- Minimal database server management and operational complexity.
- Costs proportional to usage.

## Options Considered

Relational databases such as Amazon RDS for PostgreSQL or Amazon Aurora PostgreSQL could meet the requirements of the AD Skin Tool licensing backend. Both support transactions, constraints and SQL queries.

However, the access patterns I identified do not require the flexibility of complex relational queries. Amazon DynamoDB is a better fit for these requirements because it supports key-based operations, conditional writes and transactions without requiring me to manage a database server directly.

## Decision

Based on these considerations, I chose Amazon DynamoDB with a single-table design and on-demand capacity as the database for the AD Skin Tool licensing backend.

### Data Model

I designed the data model around a single table in each environment, storing five types of records.

| Record | Responsibility |
|---|---|
| TRIAL | Stores information about the trial period. |
| LICENSE | Stores licence status and the number of active devices. |
| KEY_LOOKUP | Links a licence key hash to a licence record. |
| DEVICE | Stores device activation status. |
| WEBHOOK | Records events that have already been processed. |

Each item uses a combination of a partition key (pk) and a sort key (sk). For example, a licence record and its associated device records share the same partition key but have different sort keys.

By grouping these records in a single-table design, I can simplify database management, capacity configuration and infrastructure deployment without maintaining a separate table for each record type.

<details class="architecture-diagram" open>
<summary><strong>Single-Table Data Model</strong> - <em>A single-table data model with a composite primary key. The identifiers are illustrative.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/single-table-data-model.svg" >}}
</details>

### Access Pattern

One challenge in designing the access pattern is that Freemius and the Maya client use different identifiers. Freemius identifies a licence by its licence ID, while customers use a licence key to activate the tool through Autodesk Maya.

To connect the two identifiers, I use a KEY_LOOKUP record that maps the licence key hash to the partition key of the licence record. This allows the backend to access licence and device information using a known key without performing a Scan across the entire table.

### Data Consistency

Beyond deciding how the data is accessed, I also need to ensure it remains consistent when multiple requests arrive at the same time.

Imagine a licence already has one active device. Two new devices then attempt activation at the same time. Both requests could read the same information and assume there is still one activation slot available.

To prevent this, I use conditional writes and DynamoDB transactions so that the active device count and the device's activation status are updated within a single transaction.

If the state of the data has changed, the transaction is cancelled and the backend reads the licence status again before deciding whether activation can proceed. This mechanism keeps the active device count in the licence record consistent with the activation status of each device.

<details class="architecture-diagram" open>
<summary><strong>Concurrent Activation</strong> - <em>Concurrent activation using conditional transactions. Device B is assumed to complete its transaction first.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/concurrent-activation.svg" >}}
</details>

## Consequences

Although DynamoDB reduces the need to manage a database server, it comes with a trade-off in data model flexibility, as the data structure needs to be designed around the application's access patterns from the outset.

If I later need to search by additional attributes or support more complex reporting, I will need to reassess the data structure or add a secondary index.

From an operational perspective, KEY_LOOKUP adds one read operation, while transactions consume more read and write capacity than standard operations.

## Mitigation Plan

To maintain data consistency, I use conditional writes, strongly consistent reads and transactions where appropriate for each operation.

Beyond consistency, I also consider data retention. For example, I retain trial records after the 48-hour trial period ends so that a device with the same identifier cannot start another trial. In production, Point-in-Time Recovery and deletion protection are also enabled to protect licensing data.

In terms of scalability, I will review read and write consumption, latency, throttling, transaction conflicts and partition key distribution as customer numbers grow.

## Verification

This architectural decision is reflected in the AD Skin Tool infrastructure code, from the composite primary key and on-demand capacity to the data protection settings.

At the implementation level, trial registration, activation, validation, deactivation and webhook processing use key-based operations and data consistency mechanisms appropriate to each process.

Although these mechanisms are already in place, the database's capacity to handle concurrent requests and peak traffic still needs to be tested as product usage grows.

{{< adr-pager >}}
