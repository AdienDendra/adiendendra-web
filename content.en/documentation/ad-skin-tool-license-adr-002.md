---
title: "ADR-002: Use DynamoDB as the Licensing Database"
translationKey: "ad-skin-tool-license-adr-002"
summary: "Why I chose DynamoDB based on access patterns, single-table design and data consistency."
description: "Why I chose DynamoDB based on access patterns, single-table design and data consistency."
date: 2026-12-05T21:48:17+11:00
lastmod: 2026-12-05T22:53:21+11:00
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

For example, when a customer activates a licence through Autodesk Maya, the information the backend needs is quite specific:

- Is the licence key registered?
- Is the licence still active?
- Is the device already registered?
- How many devices are currently active?

These four questions help me determine how most of the data in the AD Skin Tool licensing backend will be accessed. In this case, the backend does not need to search across different combinations of attributes or perform complex joins. It simply needs to look up, read and update data using known identifiers.

The way an application accesses its data is known as an access pattern, and this forms the basis for my choice of database and data model.

<details class="architecture-diagram" open>
<summary><strong>Access Pattern</strong>: <em>The access pattern based on licence activation requirements.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/access-pattern.svg" >}}
</details>

## Decision Drivers

- Data access based on known identifiers.
- Data consistency when several requests arrive concurrently.
- Minimal database server management and operational complexity.
- Costs proportional to usage.

## Options Considered

Relational databases such as Amazon RDS for PostgreSQL or Amazon Aurora PostgreSQL could meet the needs of the AD Skin Tool licensing backend. Both support transactions, constraints and SQL queries.

However, based on the access patterns I identified, the backend does not need the flexibility of complex relational queries. For this reason, I was more interested in Amazon DynamoDB, which can meet these requirements through key-based operations, conditional writes and transactions without requiring me to manage a database server directly.

## Decision

Based on these considerations, I chose Amazon DynamoDB with a single-table design and on-demand capacity as the database for the AD Skin Tool licensing backend.

### Data Model

In designing the data model, I use one table in each environment to store five types of records.

| Record | Responsibility |
|---|---|
| TRIAL | Stores information about the trial period. |
| LICENSE | Stores licence status and the number of active devices. |
| KEY_LOOKUP | Links a licence key hash to a licence record. |
| DEVICE | Stores the device activation status. |
| WEBHOOK | Records events that have already been processed. |

Each item uses a combination of a Partition Key (pk) and a Sort Key (sk). For example, a licence record and its associated device records share the same partition key, while their individual sort keys distinguish them.

Grouping the data in a single-table design simplifies database management, capacity configuration and infrastructure deployment without requiring a separate table for each record type.

<details class="architecture-diagram" open>
<summary><strong>Single-Table Data Model</strong>: <em>A single-table data model with a composite primary key. The identifiers are illustrative.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/single-table-data-model.svg" >}}
</details>

### Access Pattern

One challenge in designing the access pattern is that Freemius and Autodesk Maya use different identifiers. Freemius identifies a licence by its licence ID, while customers use a licence key to activate the tool through Autodesk Maya.

To connect the two identifiers, I use a KEY_LOOKUP record that maps the licence key hash to the partition key of the licence record. This allows the backend to access licence and device information using a known key without performing a Scan across the entire table.

### Data Consistency

Besides determining how the data is accessed, I also need to ensure it remains consistent when multiple requests arrive at the same time.

Imagine a licence already has one active device, and two new devices attempt activation simultaneously. Both requests could read the same information and assume that one activation slot is still available.

To avoid this situation, I use conditional writes and DynamoDB transactions so that the active device count and device status are updated together in a single transaction.

If the state of the data has changed, the transaction is cancelled and the backend reads the licence status again before determining whether activation can still proceed. This mechanism keeps the active device count in the licence record consistent with the activation status of each device.

<details class="architecture-diagram" open>
<summary><strong>Concurrent Activation</strong>: <em>Concurrent activation using conditional transactions. Device B is assumed to complete its transaction first.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/adr-002/concurrent-activation.svg" >}}
</details>

## Consequences

Although DynamoDB reduces the need to manage a database server, this approach has implications for the flexibility of the data model, as the data structure needs to be designed around the application's access patterns from the outset.

If new requirements emerge for searches based on other attributes or more complex reporting, I will need to reassess the data structure or add a secondary index.

From an operational perspective, KEY_LOOKUP also introduces an additional read operation, while transactions consume more read and write capacity than standard operations.

## Mitigation Plan

To maintain data consistency, I use conditional writes, strongly consistent reads and transactions according to the needs of each operation.

Beyond consistency, I also consider how licensing data needs to be retained. For example, a trial record remains in the database after the 48-hour period ends so that a device with the same identifier cannot register for another trial. In Production, Point-in-Time Recovery and deletion protection are also enabled to protect licensing data.

As customer numbers grow, I will evaluate read and write consumption, latency, throttling, transaction conflicts and partition key distribution to assess scalability.

## Verification

These architectural decisions are reflected in the AD Skin Tool infrastructure code, from the composite primary key and on-demand capacity to the data protection settings.

At the implementation level, trial registration, activation, validation, deactivation and webhook processing use key-based operations and data consistency mechanisms suited to each process.

Although these mechanisms have been implemented, the database's capacity under concurrent requests and peak traffic still needs to be tested as product usage grows.

{{< adr-pager >}}
