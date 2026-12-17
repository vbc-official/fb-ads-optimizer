# FB Ads Optimizer — Auto-Set & Tối ưu Quảng cáo Meta Ads (API v24.0)

Bộ công cụ dòng lệnh (Node.js 18+ thuần, không phụ thuộc thư viện ngoài) và AI Skill (`SKILL.md`) hỗ trợ **tự động thiết lập cấu trúc chiến dịch (Auto-Set Ads)** và **chẩn đoán, tối ưu ngân sách quảng cáo Facebook/Meta Ads** theo chuẩn **Meta Marketing API v24.0 (ODAX)** cùng khung pháp lý quảng cáo Việt Nam năm **2026**.

## Tính năng chính
- **Auto-Set chiến dịch ODAX v24.0 (`build-campaign-plan.cjs`):**
  - Kiểm tra bắt buộc 6 mục tiêu ODAX (`OUTCOME_SALES`, `OUTCOME_LEADS`, `OUTCOME_ENGAGEMENT`, `OUTCOME_TRAFFIC`, `OUTCOME_AWARENESS`, `OUTCOME_APP_PROMOTION`).
  - Bảo vệ **Currency Offset** (`VND = 1`, `USD = 100`), chặn trần ngân sách ngày (`safetyMaxDailyBudget`), tự gắn UTM tracking và quét cụm từ dễ vi phạm chính sách Meta / Luật Quảng cáo `75/2025/QH15`.
  - Mọi chiến dịch, nhóm quảng cáo, quảng cáo sinh ra mặc định ở trạng thái **`PAUSED`**.
- **Phân tích & Ra quyết định tối ưu (`analyze-and-optimize.cjs`):**
  - Đọc báo cáo CSV từ Trình quản lý quảng cáo hoặc JSON từ API.
  - Tính tự động `CPA`, `ROAS`, `CPC`, `CPM`, `Link CTR (%)`, `Hook Rate (%)`, `Hold Rate (%)`, `Frequency`.
  - Phân nhóm hành động 5 trạng thái (`PAUSE_BLEEDER`, `SCALE_BUDGET +20%`, `REFRESH_CREATIVE_FATIGUE`, `WAIT_LEARNING_PHASE`, `KEEP_STEADY`) kèm chẩn đoán nút thắt phễu.
- **Đồng bộ Meta Graph API v24.0 an toàn (`meta-api-sync.cjs`):**
  - Mặc định chạy chế độ **`--dry-run`**; chỉ thực thi ghi lên Meta Ads khi người dùng truyền **`--execute`** và đã kiểm tra khớp `currency` của tài khoản quảng cáo.
- **Chuẩn hóa Conversions API (`capi-payload-helper.cjs`):**
  - Chuẩn hóa SĐT Việt Nam (`09xx` → `849xx`), email, băm `SHA-256` và tạo `event_id` chống trùng lặp giữa Browser Pixel và CAPI.

## Cài đặt

**Tải nhanh:** [Bản phát hành mới nhất (v1.0.0)](https://github.com/vbc-official/fb-ads-optimizer/releases/latest), hoặc clone:

```bash
git clone https://github.com/vbc-official/fb-ads-optimizer.git
```

### Antigravity (dạng Plugin)
Chép thư mục `fb-ads-optimizer/` vào:
- Windows: `%USERPROFILE%\.gemini\config\plugins\fb-ads-optimizer\`
- macOS / Linux: `~/.gemini/config/plugins/fb-ads-optimizer/`

### Antigravity / Claude Code / Gemini CLI / Cursor (dạng Skill độc lập)
Chép thư mục `skills/fb-ads-optimizer/` vào thư mục skills tương ứng (`~/.gemini/config/skills/`, `~/.claude/skills/`, hoặc `.claude/skills/` trong dự án).

## Cấu hình biến môi trường (khi cần đồng bộ trực tiếp Graph API)
```powershell
$env:META_ACCESS_TOKEN="EAAG..."
$env:META_AD_ACCOUNT_ID="act_1234567890"
$env:META_PIXEL_ID="9876543210"
```
*(Tuyệt đối không lưu Access Token vào file JSON cấu hình hoặc commit lên Git).*

## Công cụ CLI đi kèm

```bash
# 1. Tạo kế hoạch Auto-Set chiến dịch (mặc định PAUSED)
node skills/fb-ads-optimizer/scripts/build-campaign-plan.cjs --spec skills/fb-ads-optimizer/templates/campaign-spec.sample.json --out ads-output/plan.json

# 2. Phân tích file CSV báo cáo Ads Manager & xuất lệnh tối ưu
node skills/fb-ads-optimizer/scripts/analyze-and-optimize.cjs --input skills/fb-ads-optimizer/templates/ads-insights.sample.csv --goal MESSAGING --target-cpa 45000 --out ads-output/actions.json

# 3. Chạy thử đồng bộ Meta API (dry-run an toàn)
node skills/fb-ads-optimizer/scripts/meta-api-sync.cjs --action create-from-plan --plan ads-output/plan.json

# 4. Tạo payload CAPI chuẩn SHA-256
node skills/fb-ads-optimizer/scripts/capi-payload-helper.cjs --event Purchase --email khachhang@example.com --phone 0912345678 --value 1200000 --currency VND
```

## Giấy phép
Phát hành theo giấy phép **[MIT License](./LICENSE)** — Copyright (c) 2026 Cộng đồng Doanh nghiệp Việt Nam.
