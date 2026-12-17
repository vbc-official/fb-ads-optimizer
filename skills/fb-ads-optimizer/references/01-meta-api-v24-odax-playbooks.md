# Meta Marketing API v24.0 — Mục tiêu ODAX & Cấu trúc Auto-Set

## 1. Bảng ánh xạ 6 mục tiêu ODAX bắt buộc (`v22.0` – `v24.0`)
Từ API `v22.0` đến `v24.0`, Meta bắt buộc dùng hệ thống **ODAX (Outcome-Driven Ad Experiences)**. Các mục tiêu cũ (`CONVERSIONS`, `MESSAGES`, `LINK_CLICKS`, `LEAD_GENERATION`, `PRODUCT_CATALOG_SALES`) bị từ chối với lỗi `400 Bad Request`.

| Mục tiêu cũ (Đã bỏ) | Mục tiêu ODAX v24.0 (Bắt buộc) | Mục đích sử dụng chính |
| :--- | :--- | :--- |
| `CONVERSIONS`, `CATALOG_SALES` | **`OUTCOME_SALES`** | Mua hàng Website, Giỏ hàng, Advantage+ Sales |
| `LEAD_GENERATION` | **`OUTCOME_LEADS`** | Thu Lead Form (Instant Form) hoặc Website Lead |
| `MESSAGES`, `POST_ENGAGEMENT` | **`OUTCOME_ENGAGEMENT`** | Click-to-Messenger/WhatsApp, Tương tác, Xem video |
| `LINK_CLICKS` | **`OUTCOME_TRAFFIC`** | Kéo truy cập Website, Landing Page Views |
| `BRAND_AWARENESS`, `REACH` | **`OUTCOME_AWARENESS`** | Phủ thương hiệu, Tiếp cận tối đa |
| `APP_INSTALLS` | **`OUTCOME_APP_PROMOTION`** | Cài đặt & sự kiện trong ứng dụng di động |

---

## 2. 03 Playbook Cấu trúc Chiến dịch Phổ biến tại Việt Nam

### Playbook A — Click-to-Messenger (Thu Tin Nhắn Chốt Đơn)
- **Campaign:** `objective: "OUTCOME_ENGAGEMENT"`, `special_ad_categories: []`, `status: "PAUSED"`
- **Ad Set:**
  - `optimization_goal: "CONVERSATIONS"`
  - `billing_event: "IMPRESSIONS"`
  - `destination_type: "MESSENGER"`
  - `promoted_object: { "page_id": "<PAGE_ID>" }`

### Playbook B — Chuyển đổi Website / TMĐT (`OUTCOME_SALES` & Advantage+)
- **Campaign:** `objective: "OUTCOME_SALES"`, `buying_type: "AUCTION"`, `status: "PAUSED"`
- **Ad Set:**
  - `optimization_goal: "OFFSITE_CONVERSIONS"`
  - `billing_event: "IMPRESSIONS"`
  - `destination_type: "WEBSITE"`
  - `promoted_object: { "pixel_id": "<PIXEL_ID>", "custom_event_type": "PURCHASE" }`

### Playbook C — Thu Lead B2B / Dịch vụ (`OUTCOME_LEADS`)
- **Campaign:** `objective: "OUTCOME_LEADS"`, `status: "PAUSED"`
- **Ad Set:**
  - Instant Form trên Facebook: `destination_type: "ON_AD"`, `optimization_goal: "LEAD_GENERATION"`, `promoted_object: { "page_id": "<PAGE_ID>" }`
  - Hoặc Form trên Website: `destination_type: "WEBSITE"`, `optimization_goal: "OFFSITE_CONVERSIONS"`, `promoted_object: { "pixel_id": "<PIXEL_ID>", "custom_event_type": "LEAD" }`

---

## 3. Quy tắc Currency Offset của Meta Marketing API
Meta lưu ngân sách dưới dạng số nguyên tính theo **đơn vị nhỏ nhất** của tiền tệ:
- **Offset = `1` (không nhân 100):** `VND`, `JPY`, `KRW`, `CLP`, `TWD`…
  - Ví dụ: Ngân sách `500.000 VNĐ/ngày` → truyền `daily_budget: 500000`. *(Nếu nhầm nhân 100 sẽ thành 50.000.000 VNĐ/ngày!)*.
- **Offset = `100` (nhân 100):** `USD`, `EUR`, `GBP`, `SGD`, `AUD`…
  - Ví dụ: Ngân sách `$50/ngày` → truyền `daily_budget: 5000`.

---

## 4. Quy chuẩn Đặt tên (Taxonomy) & UTM Tracking
- **Tên Campaign:** `[ODAX]_[SanPham]_[MucTieu]_[YYYYMMDD]` (VD: `SALES_CloudVPS_Purchase_20261217`)
- **Tên Ad Set:** `[TepDoiTuong]_[GioiTinh_Tuoi]_[ViTri]` (VD: `Broad_VN_22-45_AutoPlacement`)
- **Tên Ad:** `[DinhDang]_[Hook]_[MaCreative]` (VD: `Video_HookTietKiem30Pct_V01`)
- **Chuỗi `url_tags` chuẩn:** `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}`
