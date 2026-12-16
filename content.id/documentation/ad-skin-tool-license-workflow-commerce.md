---
title: "AD Skin Tool: Commerce Integration"
translationKey: "ad-skin-tool-license-workflow-commerce"
summary: "Alur pembelian, webhook authentication, pencatatan lisensi, idempotency dan refund."
description: "Alur pembelian, webhook authentication, pencatatan lisensi, idempotency dan refund."
date: 2026-12-16T23:06:42+11:00
lastmod: 2026-12-16T23:32:18+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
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

## Event Pembelian

Ketika customer menekan tombol **Buy License**, AD Skin Tool membuka halaman checkout Freemius melalui browser, sehingga seluruh proses pembayaran berlangsung di Freemius tanpa melibatkan AWS secara langsung.

Setelah pembayaran berhasil, Freemius menerbitkan license key kepada customer dan mengirimkan webhook dengan event `payment.created` ke endpoint:

```text
POST /v1/webhooks/freemius
```

API Gateway menerima request tersebut dan meneruskannya ke Lambda. Informasi yang diterima melalui webhook antara lain event ID, product ID, payment ID, license ID dan payment environment.

## Autentikasi Webhook

Sebelum memproses informasi pembelian, Lambda perlu memastikan bahwa request tersebut berasal dari pihak yang memiliki webhook signing secret. Freemius menggunakan Product Secret Key untuk menghasilkan HMAC-SHA256 berdasarkan raw request body, kemudian menyertakan hasilnya pada HTTP header `x-signature`. Sedangkan Lambda mengambil secret yang sama dari SSM Parameter Store untuk melakukan perhitungan HMAC-SHA256 terhadap request body yang diterima.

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

Jika kedua digest identik, Lambda melanjutkan proses dengan membaca JSON payload, sedangkan request dengan signature yang tidak valid akan ditolak sebelum Lambda mengakses data lisensi di DynamoDB maupun Freemius API.

## Verifikasi Environment

Development dan Production memiliki webhook endpoint masing-masing, tetapi keduanya dapat menerima event dari produk Freemius yang sama. Oleh karena itu, Lambda membedakan transaksi berdasarkan payment environment yang terdapat pada webhook yang telah diverifikasi.

| Payment Environment | AWS Environment |
| --- | --- |
| `1` (Sandbox) | Development |
| `0` (Live) | Production |

Misalnya, ketika saya melakukan simulasi pembelian melalui Freemius Sandbox, Production dapat menerima webhook yang sama dengan Development. Dalam kondisi tersebut, Production akan mengembalikan HTTP 200 dengan outcome `IGNORED_ENVIRONMENT` tanpa melakukan perubahan terhadap DynamoDB.

## Pencatatan Lisensi

Webhook `payment.created` memberikan referensi license ID yang digunakan Lambda untuk mengambil informasi lisensi melalui Freemius API. Sebelum melakukan request tersebut, Lambda memeriksa apakah event sudah pernah diproses. Untuk mengakses Freemius API, Lambda menggunakan API bearer token yang tersimpan di SSM Parameter Store melalui endpoint berikut:

```text
GET /v1/products/{product_id}/licenses/{license_id}.json
```

Lambda kemudian memeriksa kesesuaian product ID, plan ID, payment environment dan status lisensi. Jika pembelian memenuhi ketentuan tersebut, license key yang diperoleh dari Freemius diubah menjadi SHA-256 digest sebelum disimpan di DynamoDB.

```python
key = license_key.strip()
key_hash = hashlib.sha256(
    key.encode("utf-8")
).hexdigest()
```

Dengan mekanisme ini, AWS tidak perlu menyimpan license key dalam bentuk aslinya di DynamoDB.

<details class="architecture-diagram" open>
<summary><strong>Alur Pencatatan Pembelian</strong> <em>(Alur pencatatan pembelian dari Freemius ke AWS)</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/workflow/purchase-ingestion.svg" >}}
</details>

## Atomic Write dan Idempotency

Setiap pembelian yang berhasil diproses menghasilkan tiga record di DynamoDB.

| Record | Tanggung Jawab |
| --- | --- |
| `WEBHOOK` | Mencatat event yang sudah diproses. |
| `LICENSE` | Menyimpan informasi dan status lisensi. |
| `KEY_LOOKUP` | Menghubungkan license key digest dengan record lisensi. |

Ketiga record tersebut ditulis melalui satu operasi `TransactWriteItems`, sehingga seluruh perubahan berhasil secara bersamaan atau tidak ada perubahan sama sekali.

Freemius dapat mengirimkan webhook yang sama lebih dari satu kali. Oleh karena itu, Lambda menggunakan event ID dan informasi transaksi yang tersimpan pada record `WEBHOOK` untuk mengenali duplicate event. Jika event yang sama sudah berhasil diproses, Lambda mengembalikan HTTP 200 dengan outcome `DUPLICATE` tanpa mencatat pembelian kembali. Selain itu, conditional write memastikan bahwa dua webhook yang diterima secara bersamaan tidak menyebabkan perubahan data yang tidak konsisten.

## Refund dan Pencabutan Lisensi

Ketika refund terjadi, Freemius mengirimkan event `payment.refund` melalui endpoint yang sama. Lambda kemudian menggunakan Freemius API untuk memeriksa hubungan antara transaksi pembelian dan refund, termasuk nilai pembayaran, pajak dan status lisensi. Pemeriksaan ini diperlukan karena tidak semua refund mengakibatkan pencabutan lisensi. Misalnya, Freemius dapat melakukan refund untuk keperluan koreksi pajak tanpa membatalkan lisensi customer.

Jika full refund dan pembatalan lisensi telah terkonfirmasi, Lambda mengubah status lisensi di DynamoDB menjadi `REVOKED` sekaligus mencatat webhook dalam satu transaction. Apabila webhook pembelian untuk lisensi yang sama baru diterima setelah refund berhasil diproses, status `REVOKED` tetap dipertahankan.

Perubahan status tersebut tidak langsung dikirimkan ke Maya Client, sehingga client baru mengetahui bahwa lisensi telah dicabut ketika melakukan online validation.

## Penanganan Kegagalan dan Recovery

Jika Freemius API atau DynamoDB mengalami gangguan sebelum transaksi berhasil disimpan, Lambda mengembalikan error response agar pengiriman webhook dapat dicoba kembali. Namun, apabila transaksi sudah berhasil disimpan tetapi response tidak diterima oleh Freemius, pengiriman ulang webhook akan dikenali sebagai duplicate event.

CloudWatch mencatat event ID, request ID dan processing outcome yang dapat digunakan untuk melakukan tracing tanpa mencatat license key maupun credential yang bersifat sensitif.

## Pengujian di Development

Pengujian menggunakan Freemius Sandbox pada 19 dan 21 November 2026 menunjukkan hasil berikut:

| Skenario | Hasil Pengujian |
| --- | --- |
| Successful purchase | `PURCHASE_RECORDED` |
| Webhook redelivery | `DUPLICATE` |
| Sandbox event pada Production | `IGNORED_ENVIRONMENT` |
| Full refund dengan pembatalan lisensi | `LICENSE_REVOKED` |
| Validasi Maya setelah revocation | HTTP 403 |

Pengujian ini memverifikasi proses pembelian, pencatatan lisensi, duplicate event, environment separation dan refund melalui Freemius Sandbox. Pengujian transaksi pembayaran Live oleh customer serta seluruh kemungkinan chargeback belum terkonfirmasi dalam dokumentasi pengujian tersebut.

Alasan pemilihan mekanisme ini dan konsekuensinya dijelaskan pada [ADR-004](/id/documentation/ad-skin-tool-license-adr-004/).

{{< workflow-pager >}}
