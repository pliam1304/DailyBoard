[← Mục lục Docs](../index.md)

# 02. Nhật Ký Quyết Định Kiến Trúc (ADR — Architectural Decision Records)

Tài liệu ghi nhận các quyết định kỹ thuật quan trọng, bối cảnh phát sinh và phân tích đánh đổi trong quá trình phát triển **Nhật Kí (`DailyBoard`)**.

---

## ADR-01: Chọn Kiến Trúc Local-First (IndexedDB + Slim LocalStorage + Outbox) Kết Hợp Supabase Realtime
- **Bối cảnh:** Ứng dụng nhật ký thường được mở nhanh trên điện thoại lúc đi ngoài đường hoặc ban đêm khi mạng chập chờn. Gọi API trực tiếp mỗi thao tác sẽ gây độ trễ rõ rệt và mất dữ liệu nếu rớt mạng.
- **Quyết định:** Lưu mọi thay đổi tức thì vào bộ nhớ cục bộ (ảnh/audio trong IndexedDB, metadata nhẹ trong LocalStorage), xếp từng thao tác nhỏ vào hàng đợi `OutboxOp` theo tài khoản, và đồng bộ lên Supabase khi trực tuyến kết hợp vá Realtime Delta dưới 20ms.
- **Đánh đổi:** Phức tạp hơn CRUD thuần ở khâu hợp nhất dữ liệu (`mergeStoresPreservingMedia`) và quản lý Outbox, nhưng đổi lại trải nghiệm phản hồi tức thì `0ms` và không mất dữ liệu khi ngoại tuyến.

---

## ADR-02: Giữ Hệ Sinh Thái Next.js 16 + React 19 Thay Vì Viết Lại Sang SvelteKit / Nuxt
- **Bối cảnh:** Có ý kiến đánh giá SvelteKit/Nuxt nhẹ JS phía trình duyệt hơn Next.js.
- **Quyết định:** Tiếp tục tối ưu trên nền Next.js + React hiện tại (dùng `next/dynamic` tách 9 modal nặng, build `--webpack` ổn định) thay vì viết lại toàn bộ sang framework khác.
- **Lý do:** Toàn bộ 25+ component tương tác phức tạp (vật lý 2D Hũ Viên Nang, Polaroid 3D Flip, Lofi Player, Snapshot Export, Outbox/Realtime) đã ổn định và vượt qua kiểm thử. Chi phí viết lại 100% UI sẽ cao và rủi ro phát sinh lỗi hồi quy lớn hơn nhiều so với lợi ích giảm vài chục KB JS ở quy mô ứng dụng cá nhân.

---

## ADR-03: Dùng Takumi (`@takumi-rs/image-response`) Kèm Font `BeVietnamPro` Cục Bộ Cho Dynamic OG Image
- **Bối cảnh:** Khi gửi link ứng dụng hoặc link mời 2 người qua Zalo/Messenger/Discord, cần ảnh xem trước `1200×630` sắc nét và hiển thị chuẩn dấu tiếng Việt.
- **Quyết định:** Triển khai Route Handler `/api/og` bằng Takumi (Rust native image renderer), khai báo `serverExternalPackages` trong `next.config.ts` và nhúng trực tiếp 2 tệp font `BeVietnamPro-SemiBold.ttf` & `BeVietnamPro-ExtraBold.ttf` tại `src/assets/fonts/`.
- **Lý do:** Nhanh hơn giải pháp chạy headless browser, không phụ thuộc tải font từ CDN ngoài lúc runtime và giải quyết triệt để lỗi thiếu glyph tiếng Việt của font mặc định.

---

## ADR-04: Mã Hóa Đầu Cuối `AES-GCM 256-bit` Phía Client & Xoay Vòng PIN Nguyên Tử
- **Bối cảnh:** Dù PostgreSQL RLS đã chặn người khác đọc `is_private = true`, dữ liệu riêng tư nhạy cảm vẫn nên được mã hóa trước khi rời khỏi trình duyệt.
- **Quyết định:** Mã hóa nội dung Tâm thư & Viên nang riêng tư bằng `PBKDF2 + AES-GCM 256-bit` dẫn xuất từ mã PIN; khi đổi hoặc gỡ PIN, hàm `rotateNotesPinEncryption` bắt buộc xác thực PIN cũ rồi giải mã và mã hóa lại toàn bộ ghi chú riêng tư trong một lượt nguyên tử.
- **Lý do:** Bảo vệ quyền riêng tư tối đa ngay cả ở tầng lưu trữ DB mà không sợ kẹt dữ liệu cũ khi người dùng đổi mã PIN.

---

## ADR-05: Thiết Kế Open Invite Link (`open@invite.local`) Qua `SECURITY DEFINER` RPC
- **Bối cảnh:** Cơ chế mời ban đầu bắt buộc Người 1 nhập chính xác email Người 2 trước khi tạo link, gây bất tiện khi gửi nhanh qua tin nhắn và dễ lỗi nếu Người 2 đăng ký bằng email khác.
- **Quyết định:** Hỗ trợ **Link mời mở** (dùng email chuẩn `open@invite.local` khi bỏ trống ô email), xử lý kiểm tra & gia nhập qua hàm SQL `accept_board_invitation` (`SECURITY DEFINER`) và xem trước qua `preview_board_invitation`.
- **Lý do:** Cho phép người thứ 2 chỉ cần bấm 1 đường link, đăng nhập hoặc tạo tài khoản mới bằng bất kỳ email nào là vào thẳng bảng chung, vẫn giữ ràng buộc tối đa 2 người và chặn tự mời chính mình ở tầng DB.

---

## ADR-06: Dùng Node.js Native Test Runner (`node:test`) Cho Tầng Domain `src/lib/`
- **Bối cảnh:** Cần kiểm thử tự động các quy tắc bảo mật, ngày tháng, đồng bộ, viên nang và mời link mà không làm nặng `node_modules`.
- **Quyết định:** Tách sạch logic thuần vào `src/lib/` và viết bộ test chạy trực tiếp bằng `node --test tests/core.test.ts`.
- **Lý do:** Không thêm bất kỳ devDependency test nào, chạy trọn vẹn 11 suites trong ~240ms.

---

## ADR-07: Outbox v2 Tuần Tự Hóa & Update-Before-Insert Chống Mất Chú Thích Polaroid
- **Bối cảnh:** Khi 2 người cùng dùng hoặc gõ nhanh trên điện thoại, thao tác `upsert` ghi đè `author_id` bị trigger `trg_day_photos_ownership` từ chối, đồng thời các lượt flush song song hoặc lưu ảnh base64 vào `localStorage` gây tràn hạn mức 5MB làm mất chú thích vừa nhập.
- **Quyết định:** Tách dữ liệu nhị phân khỏi `localStorage` (`stripOutboxOpMedia` / `rehydrateOutboxOpMedia`), tuần tự hóa hàng đợi theo từng tài khoản kèm `queuedAt` (`removeCompletedOutboxOps`), thực hiện `UPDATE` trước `INSERT` (giữ nguyên `author_id` gốc) và chặn `pullStoreFromSupabase` / Realtime ghi đè mục đang chờ trong Outbox.
- **Lý do:** Đảm bảo không bao giờ mất chữ khi gõ chú thích ảnh hoặc ghi chú mặt sau trên cả iOS Safari lẫn chế độ 2 người.

---

## ADR-08: Đồng Sở Hữu Ngang Quyền (Equal Co-Owners), Mốc `sharedSince` & Hiển Thị Từng Mục
- **Bối cảnh:** Sau khi ghép bảng chung, cả hai thành viên đều cùng xây dựng nhật ký ngang nhau; đồng thời người mời cần quyền chọn có chia sẻ dữ liệu lịch sử trước lúc ghép bảng hay không.
- **Quyết định:** Thiết kế mô hình **Đồng sở hữu ngang quyền**, cho phép chọn `syncScope` (`all_history` hoặc `from_join_onward` kèm mốc `sharedSince`) và bổ sung cờ `visibility` (`shared` / `solo`) trên từng bức ảnh, lời nhắc, khoản thu chi và bản ghi âm qua cơ chế mã hóa metadata tương thích ngược 100% với bảng Supabase đang chạy.
- **Lý do:** Nâng cấp quyền riêng tư linh hoạt ngay lập tức mà không gây gián đoạn hay bắt buộc migrate phá vỡ dữ liệu của người dùng hiện hữu.

---

## ADR-09: Bổ Sung Tầng `BoardRepository`, Drizzle ORM & Better Auth Tương Thích Song Song
- **Bối cảnh:** Cần lớp truy vấn cơ sở dữ liệu type-safe phía máy chủ và nền tảng xác thực hiện đại dễ mở rộng mà không làm mất phiên đăng nhập Supabase Auth hiện tại.
- **Quyết định:** Đóng gói giao tiếp dữ liệu qua `BoardRepository` (`src/lib/boardRepository.ts`), định nghĩa đầy đủ 14 bảng PostgreSQL bằng **Drizzle ORM** (`src/db/schema.ts`, `src/db/index.ts`, `/api/board/sync`) và tích hợp **Better Auth** (`src/lib/auth.ts`, `/api/auth/[...all]`) chạy song song khi cấu hình `DATABASE_URL` & `BETTER_AUTH_SECRET`.
- **Lý do:** Vừa có kiến trúc ORM + Auth chuẩn chỉnh mở rộng lâu dài, vừa bảo toàn 100% dữ liệu và tài khoản đang hoạt động trên Vercel/Supabase.

---

[← Trước: 01. Lịch sử phiên bản (Changelog)](./01-lich-su-phien-ban-changelog.md) | [Tiếp theo: 03. Nhật ký xử lý sự cố →](./03-xu-ly-su-co-troubleshooting.md)
