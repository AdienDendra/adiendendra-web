---
title: "ADR-007: Trial Session Validation & Monotonic Clock"
translationKey: "ad-skin-tool-license-adr-007"
summary: "Authoritative server time, signed entitlement dan offline trial enforcement dalam satu Maya process."
description: "Keputusan arsitektural untuk trial 48 jam dengan validasi per Maya process dan monotonic clock."
date: 2026-12-11T22:20:00+11:00
lastmod: 2026-12-11T22:20:00+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
adr_number: 7
---

{{< architecture-navigation "adr" >}}

{{< adr-pager >}}

**Status:** Implemented in Development — acceptance testing in progress. Belum dirilis ke Production.

## Context

AD Skin Tool menyediakan full-featured trial selama 48 jam sejak aktivasi pertama, satu trial per device. Trial bukan 48 jam penggunaan aktif Maya. Waktu tetap berjalan ketika tool ditutup, komputer sleep atau komputer dimatikan.

Signed entitlement memastikan bahwa data expiry yang diterima client berasal dari backend yang dipercaya. Namun, signature tidak menjamin akurasi system clock yang digunakan untuk mengevaluasi expiry. Pada pendekatan sebelumnya, client mengevaluasi waktu kalender lokal dengan persisted high-water mark untuk mendeteksi clock rollback. Saya ingin memperkuat enforcement trial tanpa mewajibkan koneksi internet selama artist bekerja.

## Decision Drivers

- Mempertahankan expiry absolut 172800 detik sejak aktivasi pertama.
- Tidak menggunakan system clock customer sebagai referensi durasi trial dalam sesi tervalidasi.
- Mengizinkan offline usage setelah online validation berhasil.
- Tidak menambahkan polling periodik, AWS resource atau data model baru.
- Memisahkan trial policy dari paid licensing policy.

## Options Considered

| Alternatif | Keuntungan | Konsekuensi |
| --- | --- | --- |
| Local wall clock dengan high-water mark | Dapat bekerja offline lintas sesi; sederhana | Ketergantungan terhadap clock dan state lokal yang dapat berubah |
| Monotonic clock saja | Mengukur elapsed time tanpa dipengaruhi clock rollback biasa | Tidak memberikan referensi tanggal expiry absolut yang persisten lintas reboot |
| Continuous online validation | Backend menentukan access setiap kali validasi | Ketergantungan internet, latency, request overhead dan gangguan workflow |
| Server time + per-process validation + monotonic deadline | Backend menjadi source of truth; akses offline dalam sesi tervalidasi | Koneksi dibutuhkan kembali pada setiap Maya process baru |

## Decision

Saya memilih authoritative server time, signed entitlement dan monotonic deadline per Maya process. Unix timestamp dipakai karena perhitungan durasi dan perbandingan expiry dapat dilakukan dengan integer yang tidak ambigu terhadap timezone. UTC datetime dengan timezone yang eksplisit juga merupakan alternatif yang valid; epoch sendiri bukan security mechanism.

### Authoritative Time

Lambda mengambil waktu dari server clock sendiri. Client tidak mengirimkan timestamp atau timezone dalam trial request. DynamoDB menyimpan start dan expiry yang tidak berubah selama lifecycle trial normal. KMS menandatangani entitlement aktif, termasuk issuance time, expiry dan device binding. Expired record tetap disimpan untuk mencegah trial baru pada device yang sama.

### Local Time Enforcement

Client memverifikasi entitlement dengan public key dan mengikat sisa waktu yang berasal dari server pada monotonic clock lokal.

```python
# Conceptual representation of the implemented calculation
remaining = signed_expiry_epoch - signed_issued_at_epoch
deadline = monotonic_at_request_start + remaining
remaining_now = max(0, deadline - current_monotonic)
```

Monotonic reference diambil sebelum request HTTPS, sehingga waktu request ikut mengurangi budget trial secara konservatif. Deadline disimpan dalam RAM Maya, bukan sebagai timestamp persisten di disk. Perubahan system epoch tidak mengubah deadline tersebut.

Client melakukan check terhadap deadline saat status atau protected action dievaluasi, bukan dengan background countdown yang terus berjalan.

### Per-process Session Validation

Aktivasi pertama tetap dilakukan secara eksplisit. Maya process baru dengan cached trial melakukan satu automatic read-only validation melalui route yang sama. Backend membaca existing trial marker, bukan membuat trial baru. Jika service tidak tersedia, protected actions tetap terkunci dan customer dapat menggunakan Retry Now. Panel reopen dan scene change dalam process yang sama tidak memerlukan trial validation baru.

Paid entitlement, paid validation interval dan offline hard expiry tidak diubah oleh keputusan ini.

## Consequences

- Artist dengan trial tervalidasi dapat bekerja offline selama sisa trial.
- Memundurkan system clock tidak menambah durasi dalam sesi tersebut.
- Fresh Maya process tidak dapat menggunakan cached trial secara offline sebelum berhasil divalidasi.
- Setiap validasi aktif tetap membutuhkan Lambda execution, DynamoDB read dan KMS signing. Tidak ada periodic trial polling maupun write untuk session validation.
- Clock implementation berbeda pada Windows, Linux dan macOS; suspend behaviour perlu diuji pada target host.
- Ini bukan jaminan tamper-proof DRM. Modifikasi runtime, OS identity dan kondisi di luar threat model tetap menjadi residual risk.

## Mitigation Plan

Backend harus mendukung read-only session validation sebelum client baru didistribusikan. Development dan Production menggunakan endpoint, data dan signing key yang berbeda. Pengujian endpoint mismatch menunjukkan pentingnya memverifikasi runtime configuration sebelum menilai kegagalan trial.

Koneksi yang gagal tidak memberikan trial grant. Existing marker dan expiry tidak di-reset oleh retry, reinstall package atau perubahan system clock.

## Verification

Pengujian pada AWS Development dan Maya 2027 Windows (Python source deployment), hingga 11 Desember 2026:

| Scenario | Result |
| --- | --- |
| Start trial dan retrieve existing record | PASS — expiry tetap 172800 detik dari start |
| Read-only check tanpa marker | PASS — HTTP 404, TRIAL_NOT_FOUND |
| Signed entitlement verification | PASS |
| New Maya process online | PASS |
| Panel reopen dan offline usage dalam sesi tervalidasi | PASS, berdasarkan pengujian pengguna |
| New process offline, reconnect dan recovery | PASS |
| Clock rollback hampir 24 jam | PASS — monotonic deadline tidak berubah; remaining berkurang 114.3689001 detik |
| Sleep/resume | PASS — system elapsed 618.2990141 s; monotonic elapsed 618.3166719 s; selisih absolut 17.66 ms |
| Shutdown/restart | PASS, berdasarkan pengujian pengguna |
| Protected operation setelah clock rollback | Belum dikonfirmasi secara terpisah |
| Hibernate/resume | Deferred — ruang penyimpanan tidak mencukupi |
| Actual offline expiry dan protected action denial | Pending |
| Native build CI | 19/19 targets PASS pada implementasi trial sebelum sinkronisasi deployment scripts |
| Native Maya runtime verification | Pending — direncanakan bersama paid licensing enhancement |
| Linux/macOS suspend acceptance | Pending |

Pengujian sleep/resume membuktikan perilaku pada mesin Windows yang diuji, bukan jaminan untuk seluruh host. Native CI tidak menggantikan Maya-host runtime verification.

## References

- [ADR-002: DynamoDB](/id/documentation/ad-skin-tool-license-adr-002/)
- [ADR-003: IAM, SSM & KMS](/id/documentation/ad-skin-tool-license-adr-003/)
- [ADR-005: Environment Isolation](/id/documentation/ad-skin-tool-license-adr-005/)
- [Technical Workflow](/id/documentation/ad-skin-tool-license-workflow/)

{{< adr-pager >}}
