---
name: fb-ads-optimizer
description: >-
  Hỗ trợ tự động thiết lập chiến dịch (Auto-Set Ads) và phân tích, chẩn đoán, tối ưu
  quảng cáo Facebook/Meta Ads theo chuẩn Meta Marketing API v24.0 (ODAX), Pixel/CAPI
  và quy định quảng cáo Việt Nam năm 2026 (Luật Quảng cáo 75/2025/QH15, thuế nhà thầu
  Meta Ads). Dùng khi cần lên cấu trúc chiến dịch mới (Tin nhắn, Chuyển đổi Website,
  Advantage+ Sales, Lead Form), đọc báo cáo Ads Manager CSV/JSON để cắt lỗ/tăng ngân
  sách/chống bão hòa creative, tạo payload Conversions API (SHA-256) hoặc kiểm duyệt
  nội dung trước khi chạy.
---

# FB Ads Optimizer Skill (v1.0.0 - Meta API v24.0)

Quy trình chuẩn 06 bước giúp thiết lập chiến dịch quảng cáo Facebook/Meta Ads tự động, an toàn ngân sách và tối ưu hiệu suất theo dữ liệu thực tế.

## Tài liệu & Công cụ đi kèm
- **Tài liệu chuyên môn (`references/`):**
  - [01-meta-api-v24-odax-playbooks.md](./references/01-meta-api-v24-odax-playbooks.md) - 6 mục tiêu ODAX v24.0, 3 cấu trúc camp phổ biến tại VN (Tin nhắn, Website/ASC, Lead Form), Currency Offset & Taxonomy.
  - [02-optimization-rules-and-fatigue.md](./references/02-optimization-rules-and-fatigue.md) - Chỉ số phễu Creative (Hook Rate, Hold Rate, Link CTR) và ma trận quyết định 5 nhóm hành động.
  - [03-pixel-capi-and-attribution.md](./references/03-pixel-capi-and-attribution.md) - Đồng bộ Pixel + Conversions API (CAPI), chống trùng `event_id`, chuẩn hóa SĐT VN `84...` băm `SHA-256` & tín hiệu chốt đơn Messenger.
  - [04-chinh-sach-meta-va-phap-ly-vn.md](./references/04-chinh-sach-meta-va-phap-ly-vn.md) - Lỗi khóa TKQC Meta, Luật Quảng cáo sửa đổi `75/2025/QH15` (hiệu lực `01/01/2026`), trách nhiệm KOL & thuế/hóa đơn Meta Ads.
- **Biểu mẫu (`templates/`):** `campaign-spec.sample.json`, `ads-insights.sample.csv`, [pre-launch-checklist.md](./templates/pre-launch-checklist.md).
- **Công cụ CLI (`scripts/`):** `build-campaign-plan.cjs`, `analyze-and-optimize.cjs`, `meta-api-sync.cjs`, `capi-payload-helper.cjs`.

## 04 Quy tắc An toàn Bắt buộc
1. **Bảo vệ đơn vị tiền tệ (`Currency Offset`):** `VND`, `JPY`, `KRW` có offset `= 1` (`500.000 đ → 500000`), còn `USD`, `EUR`, `SGD` có offset `= 100` (`$50 → 5000`). Luôn đối chiếu `currency` tài khoản quảng cáo trước khi gọi API.
2. **Khởi tạo an toàn (`PAUSED` + `--dry-run`):** Mọi chiến dịch/nhóm quảng cáo sinh ra mặc định ở trạng thái `PAUSED`. Mọi lệnh ghi lên Graph API mặc định chạy `--dry-run` cho tới khi người dùng xác nhận rõ ràng mới chạy `--execute`.
3. **Tăng ngân sách giữ máy học:** Không tăng quá `+20%`-`25%` mỗi `48-72 giờ` trên nhóm đang hiệu quả (tránh reset Learning Phase).
4. **Bảo mật Token & PII:** Tuyệt đối không ghi `META_ACCESS_TOKEN` vào file JSON hay in ra console; email/SĐT gửi CAPI phải băm `SHA-256`.

---

## Quy trình 06 bước Auto-Set & Tối ưu

### Bước 1 - Tiếp nhận mục tiêu, ngân sách & KPI
Xác định sản phẩm/dịch vụ, mục tiêu (`OUTCOME_ENGAGEMENT` cho Tin nhắn, `OUTCOME_SALES` cho Website/ASC, `OUTCOME_LEADS` cho Lead Form), tiền tệ (`VND`/`USD`), ngân sách ngày tối đa, KPI mục tiêu (`targetCPA`, `targetROAS`) và đối tượng.

### Bước 2 - Rà soát Chính sách Meta & Pháp lý Việt Nam
Kiểm tra bản nháp nội dung (`primaryText`, `headline`) và trang đích theo [04-chinh-sach-meta-va-phap-ly-vn.md](./references/04-chinh-sach-meta-va-phap-ly-vn.md) (tránh từ ngữ cam kết 100%, ám chỉ cá nhân, gắn nhãn quảng cáo KOL nếu có, kiểm tra giấy phép ngành hàng có điều kiện).

### Bước 3 - Sinh cấu trúc chiến dịch Auto-Set (`PAUSED`)
Chuẩn bị file đặc tả JSON theo mẫu `templates/campaign-spec.sample.json` và chạy:
`node scripts/build-campaign-plan.cjs --spec <spec.json> --out ads-output/plan.json`
Script tự kiểm tra ODAX, tính đúng `Currency Offset`, gắn UTM và xuất payload JSON chuẩn Graph API v24.0.

### Bước 4 - Đồng bộ Graph API v24.0 (Kiểm tra Dry-Run trước)
Kiểm tra trước ở chế độ `--dry-run`:
`node scripts/meta-api-sync.cjs --action create-from-plan --plan ads-output/plan.json`
Chỉ khi người dùng xác nhận tạo thật trên tài khoản quảng cáo, mới chạy thêm `--execute` (với `META_ACCESS_TOKEN` và `META_AD_ACCOUNT_ID` trong biến môi trường).

### Bước 5 - Chuẩn hóa Pixel & Conversions API (CAPI)
Kiểm tra sự kiện chuyển đổi (`Purchase` / `Lead` / tin nhắn chốt đơn) bằng:
`node scripts/capi-payload-helper.cjs --event Purchase --email ... --phone ... --value ... --currency VND`
Đảm bảo dùng chung `event_id` với Browser Pixel để Meta khử trùng chính xác.

### Bước 6 - Phân tích báo cáo & Ra quyết định tối ưu định kỳ
Xuất CSV từ Ads Manager (hoặc kéo qua `meta-api-sync.cjs --action pull-insights`) và chạy:
`node scripts/analyze-and-optimize.cjs --input <insights.csv> --goal <SALES|MESSAGING|LEADS> --target-cpa <num> --out ads-output/actions.json`
Rà soát các nhóm `PAUSE_BLEEDER`, `SCALE_BUDGET (+20%)`, `REFRESH_CREATIVE_FATIGUE`, `WAIT_LEARNING_PHASE` rồi áp dụng thay đổi trên Ads Manager hoặc qua `meta-api-sync.cjs --action apply-decisions`.
