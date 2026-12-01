[← Mục lục Docs](../index.md)

# 05. Design System & Trải Nghiệm Giao Diện (UI/UX)

## 1. Triết Lý Thẩm Mỹ: Warm Stationery × Soft Bento (v2)

Phiên bản v2 nâng cấp toàn diện ngôn ngữ thiết kế sang **Warm Stationery × Soft Bento** — giữ trọn chất liệu thủ công ấm áp của ảnh Polaroid, băng keo Washi và Hũ Viên Nang nhưng lược bỏ hoàn toàn viền gỗ 8px nặng nề và dải nút nhiều màu gây rối mắt trên điện thoại:
- **Sạch & Tự nhiên:** Tuyệt đối không sử dụng icon AI (`Sparkles`, `✦`, `✨`) hay lời dẫn kiểu máy móc; chữ tiếng Việt tự nhiên, sử dụng font cục bộ **`Be Vietnam Pro`**.
- **Viền mảnh tinh tế (`1px` Hairline):** Các thẻ `.stationery-card` dùng viền `1px` sắc nét với độ nổi rất nhẹ, giúp mắt tập trung vào ảnh và chữ viết.
- **Biểu tượng đồng nhất:** Toàn bộ hệ thống icon dùng `lucide-react` kích thước chuẩn `16–18px` với `strokeWidth={1.75}`.

---

## 2. Hệ Thống Chủ Đề (Themes) & Tùy Biến Cá Nhân

### 2.1. Hai Chế Độ Sáng / Đêm Tự Động Theo Giờ
- **`sunlit` (Ban ngày — 05:00 đến 18:59):** Nền giấy kem sáng `#FAF7F2`, bề mặt thẻ `#FCF9F4`, viền `#E6DDD0`, chữ mực ấm `#2C2520`.
- **`cozy-night` (Ban đêm — 19:00 đến 04:59):** Nền đêm dịu mắt `#141210`, bề mặt thẻ `#1D1916`, viền `#302A24`, chữ kem `#F2ECE4`. Kèm bộ lọc **Ánh nến hổ phách** (`warmAmberOn`).

### 2.2. Bảng Màu Hệ Thống (Color Tokens v2)

| Nhóm màu | Mã Hex (Sunlit) | Mã Hex (Cozy Night) | Vai trò sử dụng |
|---|---|---|---|
| **Nền chính (Canvas)** | `#FAF7F2` | `#141210` | Nền trang toàn màn hình |
| **Bề mặt thẻ (Card)** | `#FCF9F4` | `#1D1916` | `.stationery-card`, BottomSheet, Dock |
| **Viền thẻ (`1px`)** | `#E6DDD0` | `#302A24` | Viền phân tách nhẹ nhàng |
| **Chữ chính** | `#2C2520` | `#F2ECE4` | Tiêu đề, nội dung chính |
| **Đất nung ấm (`Terracotta`)** | `#B86B4B` | `#B86B4B` | Điểm nhấn chính, nút Thêm nhanh `+`, Tủ đồ mèo |
| **Xanh lá xô thơm (`Sage`)** | `#487A58` | `#487A58` | Trạng thái hoàn thành, Đồng sở hữu, Lưu dữ liệu |

---

## 3. Tối Ưu Giao Diện Điện Thoại (Mobile-First Architecture)

### 3.1. Mobile 1-Row TopBar (`50px`) + BottomSheet `•••`
- Trên màn hình `< 1024px`, thanh đầu trang gom gọn thành **1 hàng duy nhất**: Tên bảng + chuyển ngày nhanh bên trái; nút Đồng hành, Đổi Sáng/Tối và nút **`•••`** mở `BottomSheet` tiện ích bên phải.

### 3.2. Floating Bottom Pill Dock & Nút `+` Quick Add
- Thanh điều hướng nổi bo tròn dưới đáy gồm `Hôm nay`, `Kỷ niệm`, nút trung tâm **`+` Ghi nhanh** (mở `BottomSheet` chọn Ảnh / Việc hẹn / Ghi âm & Tệp nhạc / Viên nang / Ghi chú / Chi tiêu), `Sổ tay` và `Nhạc`.
- Màn hình `Hôm nay` mặc định đóng gọn các khung nhập liệu rỗng để không gian thoáng đãng ngay khi mở ứng dụng.

### 3.3. Tủ Đồ Cho Mèo Góc Soi Gương 45° (`CatWardrobeModal`)
- Bấm nút **Tủ đồ** ngay trên thẻ mèo mở phòng thay đồ tương tác: góc nhìn 3/4 từ phía sau lưng bạn mèo đang đứng trước chiếc gương vòm nghiêng 45°, bên trong gương phản chiếu đồng bộ mặt trước 3/4 cùng hơn 47 món trang phục nam/nữ/unisex qua 5 khe (`body`, `head`, `face`, `neck`, `prop`) và 6 màu lông.

---

[← Trước: 04. Bảo mật & Quyền riêng tư](./04-bao-mat-va-quyen-rieng-tu.md) | [Tiếp theo: 06. Quy chuẩn mã nguồn →](./06-quy-chuan-ma-nguon.md)
