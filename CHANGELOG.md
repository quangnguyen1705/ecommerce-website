# Lịch sử phiên bản

Ghi lại những gì thay đổi ở mỗi phiên bản của FN Store. Phiên bản mới nhất ở trên cùng.

## [2.0] - Đang phát triển (nhánh `release/v2.0`)

Mục tiêu: giao diện (UX) mới, đa ngôn ngữ, nhiều loại tiền tệ, mua hàng không cần tài khoản và đăng nhập bằng Auth0.

### Đã xong

- **Nền tảng giao diện:** thêm design token dùng chung (`src/styles/tokens.css`) và ba theme: A "Hiện đại, gọn gàng" (mặc định), B "Tươi sáng, thân thiện", C "Công nghệ, cá tính". Đổi theme bằng `ACTIVE_THEME` trong `src/app/config/theme-config.ts`.
- **Font tự host:** Inter, Nunito Sans, Space Grotesk qua gói `@fontsource`.
- **Bootstrap:** từ bản thử nghiệm `6.0.0-alpha.2` về bản ổn định `~5.2.3`.
- **Bảo mật:** mật khẩu database đọc từ biến môi trường `DB_PASSWORD`, không còn ghi trong code. Thêm `.env.example`.
- **Tài liệu:** thêm `README.md` (hướng dẫn cài đặt, quy trình PR) và file này.

### Dự kiến

- Làm lại giao diện: header, footer, danh sách sản phẩm (sắp xếp, lọc theo giá), chi tiết sản phẩm, giỏ hàng, checkout, lịch sử đơn hàng.
- Đa ngôn ngữ: tiếng Việt và tiếng Anh, đổi ngay trên header.
- Nhiều loại tiền tệ, quy đổi theo tỷ giá cập nhật hằng ngày; mỗi đơn lưu tỷ giá lúc đặt.
- Khách vãng lai đặt hàng bằng email; mời đăng ký thành viên sau khi đặt.
- Chuyển đăng nhập từ Okta sang Auth0 (Universal Login, đăng ký, quên mật khẩu, đăng nhập Google).

## [1.0] - 2026-12-03

Phiên bản đầu tiên (tag `v1.0`).

| Trang chủ | Danh sách sản phẩm |
| --- | --- |
| ![Trang chủ v1.0](docs/screenshots/v1.0/home.png) | ![Danh sách sản phẩm v1.0](docs/screenshots/v1.0/products.png) |

### Tính năng

- **Cửa hàng:** trang chủ, danh sách sản phẩm có phân trang, lọc theo danh mục (Books, Coffee Mugs, Mouse Pads, Luggage Tags), tìm kiếm theo tên.
- **Chi tiết sản phẩm** kèm mục "You may also like".
- **Gợi ý sản phẩm:** sản phẩm liên quan (theo danh mục, giá gần nhau, độ phổ biến) và trang Best Sellers.
- **Giỏ hàng:** lưu trên trình duyệt (localStorage), tăng giảm số lượng, xoá sản phẩm.
- **Checkout 4 bước:** thông tin liên hệ, địa chỉ giao hàng, địa chỉ thanh toán, phương thức thanh toán. Chưa xử lý thanh toán thật.
- **Tài khoản:** đăng nhập bằng Okta, xem lịch sử đơn hàng (chỉ khi đã đăng nhập).
- **Backend:** Spring Boot 2.7 + MariaDB, REST API chỉ đọc cho sản phẩm và danh mục, API đặt hàng và lịch sử đơn được bảo vệ bằng JWT.
