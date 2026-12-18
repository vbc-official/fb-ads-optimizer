---
name: fb-ads-optimizer
description: >-
  Use when automating Meta Ads v24.0 (ODAX) campaign setup, optimizing CPA/ROAS/creative fatigue, or building SHA-256 CAPI payloads | Kích hoạt khi tự động Set Camp Facebook/Meta Ads v24.0, tối ưu CPA/ROAS/bão hòa creative hoặc tạo payload CAPI SHA-256.
---

# FB Ads Optimizer Skill (v1.0.0 - Meta API v24.0)

## Overview / Tổng quan

Standardized 6-step workflow for automated Facebook/Meta Ads campaign setup, budget safety, and data-driven performance optimization aligned with Meta Marketing API v24.0 (ODAX), Pixel/CAPI, and Vietnam 2026 Advertising Law (`75/2025/QH15`).
Quy trình chuẩn 06 bước giúp thiết lập chiến dịch quảng cáo Facebook/Meta Ads tự động, an toàn ngân sách và tối ưu hiệu suất theo dữ liệu thực tế (chuẩn Meta Marketing API v24.0 ODAX, Pixel/CAPI và Luật Quảng cáo `75/2025/QH15`).

## Key Capabilities & References / Tính năng chính & Tài liệu đi kèm

- **References (`references/`):**
  - [01-meta-api-v24-odax-playbooks.md](./references/01-meta-api-v24-odax-playbooks.md) - 6 ODAX v24.0 objectives, 3 common VN campaign structures (Messaging, Website/ASC, Lead Form), Currency Offset & Taxonomy.
  - [02-optimization-rules-and-fatigue.md](./references/02-optimization-rules-and-fatigue.md) - Creative funnel metrics (Hook Rate, Hold Rate, Link CTR) & 5-action decision matrix.
  - [03-pixel-capi-and-attribution.md](./references/03-pixel-capi-and-attribution.md) - Pixel + Conversions API (CAPI) sync, `event_id` deduplication, VN phone `84...` `SHA-256` hashing & Messenger conversion signals.
  - [04-chinh-sach-meta-va-phap-ly-vn.md](./references/04-chinh-sach-meta-va-phap-ly-vn.md) - Meta account lock prevention, Advertising Law `75/2025/QH15` (effective `01/01/2026`), KOL rules & contractor tax.
- **Templates (`templates/`):** `campaign-spec.sample.json`, `ads-insights.sample.csv`, [pre-launch-checklist.md](./templates/pre-launch-checklist.md).
- **CLI Scripts (`scripts/`):** `build-campaign-plan.cjs`, `analyze-and-optimize.cjs`, `meta-api-sync.cjs`, `capi-payload-helper.cjs`.

## Safety Rules / 04 Quy tắc An toàn Bắt buộc

1. **Currency Offset Protection / Bảo vệ đơn vị tiền tệ (`Currency Offset`):** `VND`, `JPY`, `KRW` have offset `= 1` (`500.000 đ -> 500000`), while `USD`, `EUR`, `SGD` have offset `= 100` (`$50 -> 5000`). Always verify ad account `currency` before calling API.
2. **Safe Initialization / Khởi tạo an toàn (`PAUSED` + `--dry-run`):** All generated campaigns/ad sets default to `PAUSED`. All Graph API write commands default to `--dry-run` until the user explicitly confirms `--execute`.
3. **Learning Phase Budget Guard / Tăng ngân sách giữ máy học:** Never increase budget by more than `+20%`-`25%` every `48-72h` on winning ad sets (avoid resetting Learning Phase).
4. **Token & PII Security / Bảo mật Token & PII:** Never write `META_ACCESS_TOKEN` to JSON files or console output; email/phone sent to CAPI must be `SHA-256` hashed.

---

## Quick Start & 6-Step Workflow / Hướng dẫn nhanh & Quy trình 06 bước Auto-Set & Tối ưu

### Step 1 / Bước 1 - Intake Objectives, Budget & KPI (Tiếp nhận mục tiêu, ngân sách & KPI)
Identify product/service, ODAX objective (`OUTCOME_ENGAGEMENT` for Messaging, `OUTCOME_SALES` for Website/ASC, `OUTCOME_LEADS` for Lead Form), currency (`VND`/`USD`), max daily budget, target KPI (`targetCPA`, `targetROAS`), and audience.

### Step 2 / Bước 2 - Meta Policy & Vietnam Legal Review (Rà soát Chính sách Meta & Pháp lý Việt Nam)
Audit ad copy (`primaryText`, `headline`) and landing page against [04-chinh-sach-meta-va-phap-ly-vn.md](./references/04-chinh-sach-meta-va-phap-ly-vn.md) (avoid 100% guarantee claims, personal attributes, missing KOL ad labels, or restricted category permits).

### Step 3 / Bước 3 - Generate Auto-Set Campaign Plan (`PAUSED`) / Sinh cấu trúc chiến dịch Auto-Set
Prepare JSON spec based on `templates/campaign-spec.sample.json` and run:
`node scripts/build-campaign-plan.cjs --spec <spec.json> --out ads-output/plan.json`
Validates ODAX, computes `Currency Offset`, attaches UTMs, and outputs Graph API v24.0 JSON payload.

### Step 4 / Bước 4 - Graph API v24.0 Sync (Dry-Run First) / Đồng bộ Graph API v24.0
Always run `--dry-run` first:
`node scripts/meta-api-sync.cjs --action create-from-plan --plan ads-output/plan.json`
Only after explicit user confirmation, pass `--execute` (with `META_ACCESS_TOKEN` and `META_AD_ACCOUNT_ID` in environment variables).

### Step 5 / Bước 5 - Normalize Pixel & Conversions API (CAPI) / Chuẩn hóa Pixel & CAPI
Verify conversion events (`Purchase` / `Lead` / Messenger order) with:
`node scripts/capi-payload-helper.cjs --event Purchase --email ... --phone ... --value ... --currency VND`
Ensure `event_id` matches Browser Pixel for accurate Meta deduplication.

### Step 6 / Bước 6 - Insights Analysis & Optimization / Phân tích báo cáo & Ra quyết định tối ưu
Export Ads Manager CSV (or pull via `meta-api-sync.cjs --action pull-insights`) and run:
`node scripts/analyze-and-optimize.cjs --input <insights.csv> --goal <SALES|MESSAGING|LEADS> --target-cpa <num> --out ads-output/actions.json`
Review `PAUSE_BLEEDER`, `SCALE_BUDGET (+20%)`, `REFRESH_CREATIVE_FATIGUE`, and `WAIT_LEARNING_PHASE` actions before applying in Ads Manager or via `meta-api-sync.cjs --action apply-decisions`.
