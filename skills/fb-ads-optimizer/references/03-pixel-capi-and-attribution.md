# Pixel, Conversions API (CAPI) & Tối Ưu Tín Hiệu Chuyển Đổi

## 1. Chạy song song Browser Pixel + Server CAPI & Khử trùng (`Deduplication`)
- Trình duyệt (đặc biệt iOS/Safari/AdBlock) thường làm thất thoát `20%–35%` sự kiện Browser Pixel. Cần gửi song song sự kiện từ máy chủ qua **Conversions API (CAPI)** tới `POST https://graph.facebook.com/v24.0/{PIXEL_ID}/events`.
- **Quy tắc chống tính trùng 2 lần:** Cả Browser Pixel (`fbq('track', 'Purchase', ..., { eventID: 'ord_123' })`) và Server CAPI (`event_name: 'Purchase', event_id: 'ord_123'`) **bắt buộc phải gửi cùng một `event_id` duy nhất** trong vòng 48 giờ để Meta tự động gộp thành 1 chuyển đổi hợp lệ.

---

## 2. Chuẩn hóa & Băm `SHA-256` để đạt Event Match Quality (EMQ ≥ 6.0)
Meta yêu cầu dữ liệu người dùng (`user_data`) phải chuẩn hóa trước khi băm `SHA-256` (dạng hex chữ thường):
- **Email (`em`):** Xóa khoảng trắng hai đầu, chuyển toàn bộ về chữ thường (`trim().toLowerCase()`), rồi băm `SHA-256`.
- **Số điện thoại Việt Nam (`ph`):**
  - Bỏ toàn bộ khoảng trắng, dấu gạch ngang, dấu `+`, dấu chấm.
  - Nếu bắt đầu bằng `0` (VD: `0912345678`) → đổi `0` thành mã quốc gia `84` → **`84912345678`**, rồi băm `SHA-256`.
  - Nếu đã là `84912345678` → giữ nguyên và băm `SHA-256`.
- **Các trường nên gửi kèm không băm:** `client_ip_address`, `client_user_agent`, `fbp` (cookie `_fbp`), `fbc` (từ tham số `fbclid` trên URL).

---

## 3. Tối ưu cho Chiến dịch Tin nhắn (Business Messaging CAPI)
Khi chạy `OUTCOME_ENGAGEMENT` (Messenger), nếu chỉ tối ưu `CONVERSATIONS`, Meta dễ phân phối tới tệp hay nhắn "xin giá" nhưng không mua. Hãy:
1. Gắn `Lead` / `Purchase` qua CAPI hoặc CRM kết nối Fanpage khi nhân viên xác nhận đơn hàng thành công trong hộp thư.
2. Truyền kèm `value` (giá trị đơn thực tế) và `currency: "VND"` để thuật toán Meta học đúng chân dung khách có khả năng chi trả.
