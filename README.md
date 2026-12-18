# FB Ads Optimizer - Meta Ads v24.0 Auto-Set & Optimization

## Overview / Tổng quan

Zero-dependency Node.js 18+ CLI toolkit and AI Skill (`SKILL.md`) for **automated Facebook/Meta Ads campaign setup (Auto-Set Ads)** and **budget/performance optimization** aligned with **Meta Marketing API v24.0 (ODAX)** and Vietnam's **2026 Advertising Law (75/2025/QH15)**.
Bộ công cụ dòng lệnh (Node.js 18+ thuần, không phụ thuộc thư viện ngoài) và AI Skill (`SKILL.md`) hỗ trợ **tự động thiết lập cấu trúc chiến dịch (Auto-Set Ads)** và **chẩn đoán, tối ưu ngân sách quảng cáo Facebook/Meta Ads** theo chuẩn **Meta Marketing API v24.0 (ODAX)** cùng khung pháp lý quảng cáo Việt Nam năm **2026**.

## Key Capabilities / Tính năng chính

- **ODAX v24.0 Campaign Auto-Set (`build-campaign-plan.cjs`) / Tự động Set Camp ODAX v24.0:**
  - Enforces the 6 ODAX objectives (`OUTCOME_SALES`, `OUTCOME_LEADS`, `OUTCOME_ENGAGEMENT`, `OUTCOME_TRAFFIC`, `OUTCOME_AWARENESS`, `OUTCOME_APP_PROMOTION`) / Kiểm tra bắt buộc 6 mục tiêu ODAX.
  - Protects **Currency Offset** (`VND = 1`, `USD = 100`), enforces daily budget caps (`safetyMaxDailyBudget`), auto-attaches UTM tracking, and scans ad copy for Meta policy & Vietnam Advertising Law `75/2025/QH15` risks / Bảo vệ Currency Offset, chặn trần ngân sách ngày, tự gắn UTM và rà soát rủi ro chính sách.
  - All generated campaigns, ad sets, and ads default to **`PAUSED`** / Mọi chiến dịch, nhóm quảng cáo, quảng cáo sinh ra mặc định ở trạng thái **`PAUSED`**.
- **Performance Diagnostics & Optimization (`analyze-and-optimize.cjs`) / Phân tích & Ra quyết định tối ưu:**
  - Parses Ads Manager CSV exports or Graph API JSON insights / Đọc báo cáo CSV từ Trình quản lý quảng cáo hoặc JSON từ API.
  - Computes `CPA`, `ROAS`, `CPC`, `CPM`, `Link CTR (%)`, `Hook Rate (%)`, `Hold Rate (%)`, and `Frequency` / Tính tự động các chỉ số phễu và chi phí.
  - Classifies ad sets into 5 action tiers (`PAUSE_BLEEDER`, `SCALE_BUDGET +20%`, `REFRESH_CREATIVE_FATIGUE`, `WAIT_LEARNING_PHASE`, `KEEP_STEADY`) with funnel bottleneck diagnostics / Phân nhóm hành động 5 trạng thái kèm chẩn đoán nút thắt phễu.
- **Safe Meta Graph API v24.0 Sync (`meta-api-sync.cjs`) / Đồng bộ Meta Graph API v24.0 an toàn:**
  - Runs in **`--dry-run`** mode by default; only writes to Meta Ads when **`--execute`** is explicitly passed and account `currency` matches / Mặc định chạy `--dry-run`, chỉ ghi lên Meta Ads khi truyền `--execute` và khớp tiền tệ.
- **Conversions API Normalization (`capi-payload-helper.cjs`) / Chuẩn hóa Conversions API (CAPI):**
  - Normalizes Vietnam phone numbers (`09xx` -> `849xx`) and emails, hashes PII with `SHA-256`, and generates `event_id` for Browser Pixel deduplication / Chuẩn hóa SĐT, email, băm `SHA-256` và chống trùng Pixel.

## Quick Start / Hướng dẫn nhanh

### 1. Installation / Cài đặt

**Latest Release / Tải nhanh:** [v1.0.0](https://github.com/vbc-official/fb-ads-optimizer/releases/latest), or clone:

```bash
git clone https://github.com/vbc-official/fb-ads-optimizer.git
```

- **Antigravity (Plugin):** Copy `fb-ads-optimizer/` into `%USERPROFILE%\.gemini\config\plugins\fb-ads-optimizer\` (Windows) or `~/.gemini/config/plugins/fb-ads-optimizer/` (macOS / Linux).
- **Standalone Skill (Antigravity / Claude Code / Gemini CLI / Cursor):** Copy `skills/fb-ads-optimizer/` into `~/.gemini/config/skills/`, `~/.claude/skills/`, or `.claude/skills/`.

### 2. Environment Variables / Cấu hình biến môi trường (Graph API Sync)

```powershell
$env:META_ACCESS_TOKEN="EAAG..."
$env:META_AD_ACCOUNT_ID="act_1234567890"
$env:META_PIXEL_ID="9876543210"
```
*(Never store Access Tokens in JSON config files or commit them to Git / Tuyệt đối không lưu Access Token vào file JSON cấu hình hoặc commit lên Git).*

### 3. CLI Commands / Công cụ CLI đi kèm

```bash
# 1. Build Auto-Set campaign plan (default PAUSED) / Tạo kế hoạch Auto-Set chiến dịch (mặc định PAUSED)
node skills/fb-ads-optimizer/scripts/build-campaign-plan.cjs --spec skills/fb-ads-optimizer/templates/campaign-spec.sample.json --out ads-output/plan.json

# 2. Analyze Ads Manager CSV & export optimization actions / Phân tích báo cáo Ads Manager & xuất lệnh tối ưu
node skills/fb-ads-optimizer/scripts/analyze-and-optimize.cjs --input skills/fb-ads-optimizer/templates/ads-insights.sample.csv --goal MESSAGING --target-cpa 45000 --out ads-output/actions.json

# 3. Dry-run Meta API sync / Chạy thử đồng bộ Meta API (dry-run an toàn)
node skills/fb-ads-optimizer/scripts/meta-api-sync.cjs --action create-from-plan --plan ads-output/plan.json

# 4. Generate SHA-256 CAPI payload / Tạo payload CAPI chuẩn SHA-256
node skills/fb-ads-optimizer/scripts/capi-payload-helper.cjs --event Purchase --email khachhang@example.com --phone 0912345678 --value 1200000 --currency VND
```

## License / Giấy phép

Released under the **[MIT License](./LICENSE)** - Copyright (c) 2026 Cộng đồng Doanh nghiệp Việt Nam.

## VBC AI Skills Ecosystem / Hệ sinh thái AI Skill VBC
- Browse & install all **1,166+ VBC AI Skills** in one command via [vbc-skill-cli](https://github.com/vbc-official/vbc-skill-cli) (Tra cứu & cài đặt toàn bộ 1.166+ AI Skill VBC).
