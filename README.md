# FN Store – E-commerce Web Application

FN Store là website bán hàng gồm hai phần:

| Thư mục | Công nghệ | Mô tả |
| --- | --- | --- |
| `backend/ecommerce-api` | Java 17, Spring Boot 2.7, Spring Data JPA/REST, MariaDB | REST API tại `http://localhost:8080/api` |
| `frontend/angular-ecommerce` | Angular 14, Bootstrap 5.2, ng-bootstrap | Giao diện tại `http://localhost:4200` |
| `sql` | MariaDB dump | Tạo database `ecommerce` và dữ liệu mẫu |

Đăng nhập hiện dùng Okta (OIDC). Kế hoạch phiên bản 2.0 sẽ chuyển sang Auth0.

Những gì thay đổi ở từng phiên bản: xem [CHANGELOG.md](CHANGELOG.md).

## Hình ảnh (v1.0)

Chụp từ phiên bản 1.0 với dữ liệu mẫu trong thư mục `sql`.

| Trang chủ | Danh sách sản phẩm |
| --- | --- |
| ![Trang chủ](docs/screenshots/v1.0/home.png) | ![Danh sách sản phẩm](docs/screenshots/v1.0/products.png) |

| Chi tiết sản phẩm | Giỏ hàng |
| --- | --- |
| ![Chi tiết sản phẩm](docs/screenshots/v1.0/product-detail.png) | ![Giỏ hàng](docs/screenshots/v1.0/cart.png) |

| Checkout | Điện thoại |
| --- | --- |
| ![Checkout](docs/screenshots/v1.0/checkout.png) | ![Trang chủ trên điện thoại](docs/screenshots/v1.0/home-mobile.png) |

Khi có phiên bản mới, thêm ảnh vào `docs/screenshots/<phiên-bản>/` và cập nhật mục này cùng `CHANGELOG.md`.

---

## 1. Cài đặt công cụ

| Công cụ | Phiên bản | Ghi chú |
| --- | --- | --- |
| [Git](https://git-scm.com/downloads) | mới nhất | |
| [JDK](https://adoptium.net/) | 17 | Không cần cài Maven, repo có sẵn Maven Wrapper (`mvnw`) |
| [Node.js](https://nodejs.org/) | 16.x hoặc 18.x LTS | Angular 14 hỗ trợ chính thức Node 14.15+ và 16.10+ |
| [MariaDB](https://mariadb.org/download/) | 10.4 trở lên | Hoặc XAMPP có sẵn MariaDB |
| IDE (tuỳ chọn) | | IntelliJ IDEA hoặc VS Code |

Kiểm tra sau khi cài:

```bash
git --version
java -version      # phải là 17
node -v
npm -v
```

---

## 2. Tải mã nguồn

```bash
git clone https://github.com/quangnguyen1705/ecommerce-website.git
cd ecommerce-website
```

---

## 3. Tạo database

1. Khởi động MariaDB.
2. Tạo user cho ứng dụng (đặt mật khẩu của riêng bạn):

   ```sql
   CREATE USER 'ecommerceapp'@'localhost' IDENTIFIED BY 'mat-khau-cua-ban';
   GRANT ALL PRIVILEGES ON ecommerce.* TO 'ecommerceapp'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. Import các file trong thư mục `sql`. Mỗi file tự tạo database `ecommerce` nếu chưa có và tạm tắt kiểm tra khoá ngoại, nên thứ tự không quan trọng.

   Bằng dòng lệnh (macOS/Linux, hoặc Git Bash trên Windows):

   ```bash
   for f in sql/*.sql; do mariadb -u root -p < "$f"; done
   ```

   Bản MariaDB cũ dùng lệnh `mysql` thay cho `mariadb`.

   Hoặc dùng HeidiSQL, DBeaver, phpMyAdmin: mở từng file trong `sql` và chạy.

---

## 4. Chạy backend

Backend đọc cấu hình nhạy cảm từ **biến môi trường**, không ghi trong code. Xem file mẫu `backend/ecommerce-api/.env.example`.

| Biến | Bắt buộc | Mặc định |
| --- | --- | --- |
| `DB_PASSWORD` | Có | (không có) |
| `DB_USERNAME` | Không | `ecommerceapp` |
| `DB_URL` | Không | `jdbc:mariadb://localhost:3306/ecommerce` |
| `FRONTEND_URL` | Không | `http://localhost:4200` |
| `OKTA_ISSUER`, `OKTA_AUDIENCE` | Không ở môi trường dev | giá trị trong `application-dev.properties` |

Chạy với profile `dev`:

**Windows (PowerShell)**

```powershell
cd backend/ecommerce-api
$env:DB_PASSWORD="mat-khau-cua-ban"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

**macOS / Linux**

```bash
cd backend/ecommerce-api
export DB_PASSWORD="mat-khau-cua-ban"
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**IntelliJ IDEA:** mở `EcommerceApiApplication`, vào *Run › Edit Configurations*, đặt *Active profiles* = `dev` và thêm `DB_PASSWORD=...` vào *Environment variables*.

Kiểm tra: mở http://localhost:8080/api/products, thấy danh sách sản phẩm dạng JSON là được.

> Không bao giờ commit mật khẩu hay file `.env`. File `.env` đã có trong `.gitignore`.

---

## 5. Chạy frontend

```bash
cd frontend/angular-ecommerce
npm install
npx ng serve
```

Mở http://localhost:4200.

Đổi giao diện (theme A, B, C): sửa `ACTIVE_THEME` trong `src/app/config/theme-config.ts`.

---

## 6. Quy trình làm việc và tạo Pull Request

### Các nhánh

| Nhánh | Dùng để |
| --- | --- |
| `main` | Bản ổn định đang dùng. Không commit trực tiếp. |
| `release/v2.0` | Gom các thay đổi của phiên bản 2.0 (UX mới, Auth0). |
| `feature/...`, `fix/...`, `docs/...` | Mỗi việc một nhánh, tách ra từ nhánh `release` đang làm. |

Mỗi phiên bản phát hành được gắn tag (`v1.0`, `v2.0`, …) để có thể quay lại bất cứ lúc nào.

### Các bước tạo PR

1. Cập nhật nhánh gốc và tạo nhánh mới:

   ```bash
   git checkout release/v2.0
   git pull
   git checkout -b feature/ten-tinh-nang
   ```

2. Code, rồi kiểm tra trước khi commit:

   ```bash
   # frontend
   cd frontend/angular-ecommerce
   npx ng build
   npx ng test --watch=false

   # backend
   cd backend/ecommerce-api
   ./mvnw test        # cần MariaDB đang chạy và đã đặt DB_PASSWORD
   ```

3. Commit với nội dung ngắn gọn, rõ việc đã làm:

   ```bash
   git add .
   git commit -m "Add price filter to product list"
   git push -u origin feature/ten-tinh-nang
   ```

4. Trên GitHub, bấm **Compare & pull request**. Chọn **base** là `release/v2.0` (không phải `main`).
5. Trong mô tả PR, ghi: làm gì, vì sao, cách test, ảnh chụp màn hình nếu có thay đổi giao diện. Thêm một dòng vào mục đang phát triển trong `CHANGELOG.md`.
6. Chờ review. Sửa theo góp ý bằng commit mới trên cùng nhánh, PR sẽ tự cập nhật.
7. Khi được duyệt thì merge. Xoá nhánh sau khi merge.

### Phát hành phiên bản

Khi `release/v2.0` hoàn tất và đã test: mở PR từ `release/v2.0` vào `main`, merge, rồi gắn tag:

```bash
git checkout main
git pull
git tag -a v2.0 -m "FN Store v2.0"
git push origin v2.0
```

---

## 7. Lỗi thường gặp

| Lỗi | Cách xử lý |
| --- | --- |
| `Access denied for user 'ecommerceapp'` | Chưa đặt `DB_PASSWORD` hoặc sai mật khẩu. |
| `Could not resolve placeholder 'fnstore.cors.allowed-origins'` | Chưa bật profile `dev`. |
| Frontend gọi API bị lỗi CORS | Backend chưa chạy, hoặc `FRONTEND_URL` không khớp địa chỉ frontend. |
| `ng: command not found` | Dùng `npx ng ...` thay cho `ng ...`. |
| Port 8080 hoặc 4200 đã bị dùng | Tắt ứng dụng đang chiếm port, hoặc đặt `SERVER_PORT` cho backend / `npx ng serve --port 4300` cho frontend. |
