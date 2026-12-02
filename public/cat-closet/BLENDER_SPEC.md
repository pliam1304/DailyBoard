# Quy chuẩn xuất đồ 2.5D từ Blender cho Kho Đồ Mèo (`Nhật Kí`)

Hệ thống [`CatClosetArtwork.tsx`](../../src/components/cat/CatClosetArtwork.tsx) đã tích hợp sẵn bộ vẽ **2.5D Clay-Plushie** cho toàn bộ 66+ món đồ và đồng thời hỗ trợ **thả trực tiếp ảnh `.webp` nền trong suốt xuất từ Blender** mà không cần cài Three.js hay làm nặng trình duyệt.

## 1. Cấu trúc thư mục đặt file `.webp`
Khi bạn render một món đồ trong Blender, xuất ra định dạng **WebP (RGBA — Transparent Background)** và đặt đúng theo `slot` + `id` trong [`src/lib/catWardrobe.ts`](../../src/lib/catWardrobe.ts):

```text
public/cat-closet/
├── thumb/{slot}/{id}.webp    # Mẫu áo/phụ kiện hiển thị trên ô chọn trong Kho đồ (512×512 px)
├── front/{slot}/{id}.webp    # Lớp đồ góc chính diện (phản chiếu trong gương & trên bệ cửa sổ, 512×512 px)
└── back45/{slot}/{id}.webp   # Lớp đồ góc lưng 45° đứng trước gương (512×512 px)
```

Ví dụ cho món `ao-dai-tet` (`slot: 'body'`):
- `public/cat-closet/thumb/body/ao-dai-tet.webp`
- `public/cat-closet/front/body/ao-dai-tet.webp`
- `public/cat-closet/back45/body/ao-dai-tet.webp`

Sau khi đặt file xong, chỉ cần bật `hasBlenderSprite: true` ở món đó trong `WARDROBE_ITEMS` (`src/lib/catWardrobe.ts`) là ứng dụng tự động chuyển sang bản render Blender.

## 2. Thông số Camera & Ánh sáng chuẩn trong Blender
- **Engine:** Cycles (128 samples + Denoise) hoặc EEVEE Next, bật `Film -> Transparent`.
- **Chất liệu (Shader):** Principled BSDF với `Roughness = 0.78–0.88`, `Subsurface Weight = 0.08` (tạo chất đất sét mịn / bông ấm đồng bộ với sổ tay).
- **Ánh sáng:**
  - Key Light ấm (`#FFF4E2`) chếch góc trên-trái 45°.
  - Fill Light kem dịu (`#F5E6D3`) bên phải để không bị bóng đen gắt.
- **3 Camera cố định (`Orthographic`):**
  1. `Cam_Thumb`: Góc nghiêng nhẹ `Elevation 18°`, `Azimuth -15°` chiếu riêng món đồ trên giá treo.
  2. `Cam_Front`: Góc chính diện hơi chếch `Elevation 8°`, dùng chung model mèo gốc làm `Holdout` (ẩn thân mèo nhưng giữ phần che khuất tự nhiên cho cổ áo/mũ).
  3. `Cam_Back45`: Xoay `Azimuth 135°`, `Elevation 12°` hướng từ sau lưng mèo về phía gương, bật `Holdout` trên thân mèo gốc.
