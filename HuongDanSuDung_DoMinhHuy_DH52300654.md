# TRƯỜNG ĐẠI HỌC CÔNG NGHỆ SÀI GÒN
## KHOA CÔNG NGHỆ THÔNG TIN

---

# HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG

**Đề tài: XÂY DỰNG WEBSITE QUẢN LÝ THIẾT BỊ ĐIỆN TỬ – LuisGaf Store**

**Sinh viên:** Đỗ Minh Huy – DH52300654

---

## PHẦN A. LINK DEMO TRỰC TUYẾN

Nếu chỉ muốn xem demo, không cần cài đặt gì cả:

| | Địa chỉ |
|---|---|
| Website | https://dominhhuy-dh52300654.up.railway.app |
| Trang Admin | https://dominhhuy-dh52300654.up.railway.app/admin.html |
| Thu cũ đổi mới | https://dominhhuy-dh52300654.up.railway.app/trade-in.html |
| Tra cứu bảo hành | https://dominhhuy-dh52300654.up.railway.app/warranty.html |

**Tài khoản Admin:**
- Tên đăng nhập: `dominhhuy`
- Mật khẩu: `123456`

---

## PHẦN B. CÀI ĐẶT VÀ CHẠY TRÊN MÁY CỤC BỘ

### B.1. Yêu cầu hệ thống

| Phần mềm | Phiên bản | Tải về |
|---|---|---|
| Node.js | v18 trở lên (LTS) | https://nodejs.org |
| MySQL Server | 8.0 | https://dev.mysql.com/downloads/mysql/ |
| Trình duyệt | Chrome / Edge / Firefox mới nhất | — |

---

### B.2. Cài đặt Node.js

1. Vào https://nodejs.org → tải bản **LTS**.
2. Chạy file `.msi` → bấm **Next** đến cuối → **Finish**.
3. Kiểm tra: mở Command Prompt, gõ `node --version` → hiện `v18.x.x` là thành công.

---

### B.3. Cài đặt MySQL

1. Vào https://dev.mysql.com/downloads/mysql/ → chọn **Windows (x86, 64-bit), MSI Installer**.
2. Chạy installer → chọn **Developer Default** → **Next**.
3. Tại bước **Accounts and Roles**: đặt mật khẩu cho tài khoản `root` (nhớ ghi lại).
4. Ghi nhớ **port** MySQL (mặc định 3306).

---

### B.4. Cài đặt thư viện dự án (npm packages)

Mở Command Prompt, chạy lệnh sau trong thư mục `server/`:

```
cd đường_dẫn_đến_project\server
npm install
```

Lệnh này tự động đọc file `package.json` và cài các thư viện:

| Thư viện | Mục đích |
|---|---|
| express | Web server framework |
| mysql2 | Kết nối và truy vấn MySQL |
| bcryptjs | Mã hóa mật khẩu người dùng |
| jsonwebtoken | Xác thực JWT (đăng nhập) |
| cors | Cho phép frontend gọi API |
| dotenv | Đọc biến môi trường từ file `.env` |

> **Lưu ý:** Thư mục `node_modules/` được tạo ra sau khi chạy `npm install`. Thư mục này **không được** đưa vào file nộp vì rất nặng (hàng trăm MB). Thầy/cô chỉ cần chạy `npm install` là đủ.

---

### B.5. Cài đặt thư viện font (FontAwesome)

Dự án sử dụng FontAwesome 7 được lưu trực tiếp trong thư mục:
```
assest/fonts/fontawesome-free-7.1.0-web/
```

Thư viện này đã được **bao gồm sẵn trong source code**, **không cần cài thêm** bất kỳ gì. Chỉ cần giữ nguyên thư mục `assest/fonts/` khi copy project là dùng được.

Ngoài ra, một số thư viện font/icon được load qua CDN (cần có internet):
- Bootstrap Icons: `https://cdn.jsdelivr.net/npm/bootstrap-icons`
- Google Fonts (Roboto): `https://fonts.googleapis.com`
- Chart.js (biểu đồ admin): `https://cdn.jsdelivr.net/npm/chart.js`

---

### B.6. Cấu hình kết nối Database

Tạo file `.env` trong thư mục `server/` với nội dung:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=mật_khẩu_mysql_của_bạn
DB_NAME=ThietBiDienTu
PORT=3000
JWT_SECRET=luisgaf_secret_key_2026
```

> **Lưu ý:** File `.env` chứa thông tin nhạy cảm, **không được** đưa vào file nộp. Thầy/cô tự tạo file này theo hướng dẫn trên.

---

### B.7. Tạo database và nhập dữ liệu

**Dùng lệnh:**
```
mysql -u root -p < setup_mysql.sql
```

**Hoặc dùng MySQL Workbench:**
1. Mở MySQL Workbench → kết nối localhost.
2. Vào **File → Open SQL Script** → chọn file `server/setup_mysql.sql`.
3. Bấm **Execute** (biểu tượng tia sét ⚡).

File `setup_mysql.sql` sẽ tự động:
- Tạo database `ThietBiDienTu`
- Tạo đủ 7 bảng (NguoiDung, DanhMuc, ThuongHieu, SanPham, DonHang, ChiTietDonHang, GioHang)
- Insert 10 danh mục, 29 thương hiệu và **56 sản phẩm** mẫu

---

### B.8. Khởi động server

```
cd đường_dẫn_đến_project\server
node server.js
```

Nếu thành công sẽ hiện:
```
🚀 Server chạy tại http://localhost:3000
✅ Kết nối MySQL thành công
```

Mở trình duyệt vào: **http://localhost:3000**

---

## PHẦN C. CẤU TRÚC THƯ MỤC NỘP BÀI

```
HoVaTen_MSSV/
├── code/
│   ├── assest/
│   │   ├── css/              ← CSS toàn trang
│   │   ├── javascript/       ← JS xử lý giao diện
│   │   ├── img/              ← Hình ảnh sản phẩm
│   │   └── fonts/            ← FontAwesome (đã có sẵn, giữ nguyên)
│   ├── server/
│   │   ├── routes/           ← API backend
│   │   ├── middleware/       ← Xác thực JWT
│   │   ├── db.js             ← Kết nối MySQL
│   │   ├── server.js         ← Entry point
│   │   ├── package.json      ← Danh sách thư viện npm
│   │   └── setup_mysql.sql   ← Script tạo DB + insert dữ liệu
│   │   (KHÔNG NỘP: node_modules/, .env)
│   ├── index.html
│   ├── store.html
│   ├── product.html
│   ├── cart-detail.html
│   ├── checkout.html
│   ├── order-tracking.html
│   ├── admin.html
│   ├── trade-in.html         ← Trang thu cũ đổi mới
│   └── warranty.html         ← Trang tra cứu bảo hành
└── BaoCao_HoVaTen_MSSV.docx
```

---

## PHẦN D. HƯỚNG DẪN SỬ DỤNG

### D.1. Trang khách hàng

**Mua sắm:**
1. Vào trang chủ → xem sản phẩm bán chạy hoặc bấm danh mục.
2. Dùng thanh tìm kiếm để tìm theo tên sản phẩm.
3. Bấm vào sản phẩm → xem chi tiết, tồn kho, **thời hạn bảo hành**.
4. Chọn số lượng → **"Thêm Vào Giỏ"** hoặc **"Mua ngay"**.
5. Bấm icon giỏ hàng → **"Xem giỏ hàng"** → **"Tiến hành đặt hàng"**.

**Đặt hàng:**
1. Điền thông tin: Họ tên, Số điện thoại, Địa chỉ.
2. Nếu đã đăng nhập và lưu thông tin cá nhân → form tự điền sẵn.
3. Chọn phương thức thanh toán: COD hoặc Chuyển khoản.
4. Bấm **"ĐẶT HÀNG"** → nhận mã đơn hàng.

**Tra cứu đơn hàng:** Menu → "Tra cứu Đơn hàng" → nhập mã đơn + SĐT.

**Tra cứu bảo hành:** Menu → "Tra cứu bảo hành" → nhập SĐT + mã đơn hàng → xem thời hạn bảo hành từng sản phẩm.

**Thu cũ đổi mới:** Menu → "Thu cũ đổi mới" → xem bảng giá thu mua thiết bị cũ.

**Đăng ký/Đăng nhập:** Bấm "Đăng nhập" ở header.

**Thông tin cá nhân:** Đăng nhập → bấm tên → "Thông tin cá nhân" → điền Họ tên, Ngày sinh, SĐT, Địa chỉ, Email → **"Lưu"**.

---

### D.2. Trang quản trị (Admin)

**Đăng nhập:**
- Tên đăng nhập: `dominhhuy` / Mật khẩu: `123456`
- Sau khi đăng nhập tự chuyển sang `/admin.html`

**Tab Thống kê:**
- Xem doanh thu hôm nay, đơn mới, hàng sắp hết, số khách.
- Bấm **Ngày / Tuần / Tháng / Năm** để xem biểu đồ doanh thu.
- Top 5 sản phẩm bán chạy (Bar Chart).

**Tab Sản phẩm & Kho:**
- **Thêm:** Bấm **"+ Thêm mới"** → điền thông tin (bao gồm **Thời hạn bảo hành**) → **"Lưu"**.
- **Sửa:** Bấm **"Sửa"** → chỉnh sửa → **"Lưu"**.
- **Xóa:** Bấm **"Xóa"** → xác nhận.
- Tồn kho **màu đỏ** = sắp hết hoặc hết hàng (≤ 5).
- Cột **Bảo hành** hiển thị thời hạn từng sản phẩm.

**Tab Đơn hàng:**
- Lọc theo trạng thái, bấm vào dòng → chọn trạng thái mới → **"Cập nhật"**.
- Chuyển **"Đã xác nhận"** → tồn kho tự động trừ.
- Chuyển **"Đã hủy"** → tồn kho được hoàn trả.

**Tab Khách hàng:**
- Hiển thị cả khách có tài khoản lẫn khách vãng lai.

---

## PHẦN E. XỬ LÝ SỰ CỐ THƯỜNG GẶP

| Lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| Cannot connect to MySQL | MySQL chưa chạy hoặc sai cấu hình | Kiểm tra MySQL đang chạy, kiểm tra file `.env` |
| Port 3000 already in use | Có tiến trình khác dùng port 3000 | Đổi `PORT=3001` trong `.env` |
| Trang trắng, không có sản phẩm | Server chưa chạy | Chạy `node server.js` trong thư mục `server/` |
| Đăng nhập admin không được | Chưa tạo tài khoản admin | Chạy lại `setup_mysql.sql` |
| Font icon không hiển thị | Mất thư mục `assest/fonts/` | Copy lại thư mục `fonts/` vào `assest/` |

---

*Sinh viên: Đỗ Minh Huy – DH52300654 – DH52300654@student.stu.edu.vn*
