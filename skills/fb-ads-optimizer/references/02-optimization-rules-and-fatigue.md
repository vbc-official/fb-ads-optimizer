# Quy Tắc Tối Ưu Quảng Cáo & Chẩn Đoán Creative Fatigue

## 1. Chỉ số Chẩn đoán Phễu Sáng tạo (Creative Funnel)
| Chỉ số | Công thức | Ngưỡng tham chiếu | Ý nghĩa khi thấp |
| :--- | :--- | :---: | :--- |
| **Hook Rate** | `3s Video Views / Impressions` | **`≥ 25% - 30%`** | 3 giây đầu video / ảnh bìa không giữ chân được người xem. |
| **Hold Rate** | `ThruPlay / 3s Video Views` | **`≥ 20% - 25%`** | Phần thân nội dung lan man, thiếu chứng cứ/lợi ích thuyết phục. |
| **Link CTR** | `Inline Link Clicks / Impressions` | **`≥ 1,2% - 1,5%`** | Lời kêu gọi hành động (CTA) hoặc ưu đãi chưa đủ hấp dẫn. |
| **Frequency** | `Impressions / Reach` (7 ngày) | **`< 2,5`** (Retarget `< 4,0`) | Vượt ngưỡng này kèm CTR giảm là dấu hiệu **bão hòa Creative**. |

---

## 2. Ma trận 05 Quyết định Tối ưu Ngân sách

1. **`WAIT_LEARNING_PHASE` (Chờ đủ dữ liệu):**
   - *Điều kiện:* Chi tiêu `< 1,5 × CPA mục tiêu` và chưa đạt ngưỡng tối thiểu để kết luận.
   - *Hành động:* Không sửa ngân sách, không sửa targeting để thuật toán hoàn tất máy học.

2. **`PAUSE_BLEEDER` (Cắt lỗ ngay):**
   - *Điều kiện:*
     - Chi tiêu `≥ 2,0 × CPA mục tiêu` nhưng **`0` chuyển đổi**; **HOẶC**
     - Chi tiêu `≥ 3,0 × CPA mục tiêu` và `CPA thực tế > 1,5 × CPA mục tiêu` (hoặc với chiến dịch bán hàng có doanh thu: `ROAS < 0,7 × ROAS mục tiêu`).
   - *Hành động:* Tạm tắt nhóm/mẫu quảng cáo lỗ để dồn ngân sách sang nhóm thắng.

3. **`SCALE_BUDGET` (Tăng ngân sách an toàn `+20%`):**
   - *Điều kiện:* Có ít nhất `3` chuyển đổi trong kỳ đánh giá, `CPA ≤ 0,85 × CPA mục tiêu` (hoặc `ROAS ≥ 1,2 × ROAS mục tiêu`), và `Frequency < 2,5`.
   - *Hành động:* Tăng `daily_budget` tối đa **`+20%` đến `+25%`** mỗi `48-72 giờ`. Nếu muốn nhân gấp 3-5 lần, hãy nhân bản (duplicate) sang chiến dịch mới thay vì tăng đột ngột trên nhóm đang chạy.

4. **`REFRESH_CREATIVE_FATIGUE` (Làm mới Creative chống bão hòa):**
   - *Điều kiện:* `Frequency ≥ 2,5` (hoặc `≥ 4,0` với tệp remarketing) kèm `Link CTR < 1,0%` hoặc `CPA > 1,15 × CPA mục tiêu`.
   - *Hành động:* Giữ nguyên tệp đối tượng thắng, sản xuất `2-3` biến thể Hook 3 giây đầu mới và tắt mẫu cũ đã bão hòa.

5. **`KEEP_STEADY` (Duy trì ổn định):**
   - *Điều kiện:* `CPA` và `ROAS` nằm trong vùng mục tiêu (`0,85× - 1,15×`).
   - *Hành động:* Giữ nguyên ngân sách, tiếp tục theo dõi.

---

## 3. Chẩn đoán nút thắt phễu (Khi CPA cao bất thường)
- **Hook Rate thấp (`< 20%`) + Link CTR thấp:** Lỗi ở 3 giây đầu video hoặc hình ảnh tĩnh → đổi góc mở đầu, tiêu đề phủ trên ảnh.
- **Hook Rate tốt (`≥ 25%`) + Link CTR thấp (`< 1%`):** Khách xem nhưng không bấm → làm rõ giá/ưu đãi và nút CTA.
- **Link CTR cao (`≥ 1,5%`) + CPA/Tin nhắn đắt:** Lỗi nằm ở **sau cú click** (Landing Page tải chậm, giá bán cao so với đối thủ, form dài, hoặc tốc độ trả lời tin nhắn chậm).
