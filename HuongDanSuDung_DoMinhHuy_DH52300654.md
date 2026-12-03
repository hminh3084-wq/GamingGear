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

### B.2. Cài đặt Node.js

1. Vào https://nodejs.org → tải bản **LTS**.
2. Chạy file `.msi` → bấm **Next** đến cuối → **Finish**.
3. Kiểm tra: mở Command Prompt, gõ `node --version` → hiện `v18.x.x` là thành công.

### B.3. Cài đặt MySQL

1. Vào https://dev.mysql.com/downloads/mysql/ → chọn **Windows (x86, 64-bit), MSI Installer**.
2. Chạy installer → chọn **Developer Default** → **Next**.
3. Tại bước **Accounts and Roles**: đặt mật khẩu cho tài khoản `root` (nhớ ghi lại).
4. Ghi nhớ **port** MySQL (mặc định 3306).

### B.4. Cài đặt thư viện dự án

Mở Command Prompt, chạy:

```
cd đường_dẫn_đến_project\server
npm install
```

Các thư viện được cài: `express`, `mysql2`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`.

### B.5. Cấu hình kết nối Database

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

### B.6. Tạo database và nhập dữ liệu

**Dùng lệnh:**
```
mysql -u root -p < setup_mysql.sql
```

Lệnh này sẽ tự động tạo database, tạo bảng và insert 56 sản phẩm mẫu.

**Hoặc dùng MySQL Workbench:**
1. Mở MySQL Workbench → kết nối localhost.
2. Vào **File → Open SQL Script** → chọn file `setup_mysql.sql`.
3. Bấm **Execute** (biểu tượng tia sét).

### B.7. Khởi động server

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

## PHẦN C. HƯỚNG DẪN SỬ DỤNG

### C.1. Trang khách hàng

**Mua sắm:**
1. Vào trang chủ → xem sản phẩm bán chạy hoặc bấm danh mục.
2. Bấm vào sản phẩm để xem chi tiết.
3. Chọn số lượng → bấm **"Thêm Vào Giỏ"** hoặc **"Mua ngay"**.
4. Bấm icon giỏ hàng → **"Xem giỏ hàng"** → **"Tiến hành đặt hàng"**.

**Đặt hàng:**
1. Điền thông tin: Họ tên, Số điện thoại, Địa chỉ.
2. Chọn phương thức thanh toán: COD hoặc Chuyển khoản.
3. Bấm **"ĐẶT HÀNG"** → nhận mã đơn hàng.

**Tra cứu đơn hàng:**
1. Vào menu → **"Tra cứu Đơn hàng"**.
2. Nhập mã đơn + số điện thoại → bấm **"Tra cứu"**.

**Đăng ký tài khoản:**
1. Bấm **"Đăng nhập"** ở header → bấm **"Đăng ký"**.
2. Nhập tên đăng nhập, mật khẩu → bấm **"ĐĂNG KÝ"**.

**Chỉnh sửa thông tin cá nhân:**
1. Đăng nhập → bấm tên mình ở header → **"Thông tin cá nhân"**.
2. Điền Họ tên, Ngày sinh, SĐT, Địa chỉ, Email → **"Lưu"**.
3. Lần sau vào trang đặt hàng sẽ tự điền thông tin.

### C.2. Trang quản trị (Admin)

**Đăng nhập Admin:**
- Tên đăng nhập: `dominhhuy`
- Mật khẩu: `123456`
- Sau khi đăng nhập → tự chuyển sang trang admin.

**Tab Thống kê:**
- Xem doanh thu hôm nay, số đơn mới, sản phẩm sắp hết hàng, số khách hàng.
- Bấm **Ngày / Tuần / Tháng / Năm** để xem biểu đồ doanh thu.
- Xem top 5 sản phẩm bán chạy nhất.

**Tab Sản phẩm & Kho:**
- **Thêm:** Bấm **"+ Thêm mới"** → điền thông tin → **"Lưu"**.
- **Sửa:** Bấm **"Sửa"** → chỉnh sửa → **"Lưu"**.
- **Xóa:** Bấm **"Xóa"** → xác nhận.
- Tồn kho **màu đỏ** = sắp hết hoặc hết hàng (≤ 5).

**Tab Đơn hàng:**
- Bấm tab trạng thái để lọc đơn hàng.
- Bấm vào dòng đơn → chọn trạng thái mới → **"Cập nhật"**.
- Chuyển sang **"Đã xác nhận"** → tồn kho tự động bị trừ.
- Chuyển sang **"Đã hủy"** → tồn kho được hoàn trả.

**Tab Khách hàng:**
- Hiển thị cả khách có tài khoản lẫn khách vãng lai.
- Thông tin: Họ tên, SĐT, Tên đăng nhập, Số đơn, Tổng chi tiêu.

---

## PHẦN D. XỬ LÝ SỰ CỐ THƯỜNG GẶP

| Lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| Cannot connect to MySQL | MySQL chưa chạy hoặc sai cấu hình | Kiểm tra MySQL đang chạy, kiểm tra file `.env` |
| Port 3000 already in use | Có tiến trình khác dùng port 3000 | Đổi `PORT=3001` trong `.env` |
| Trang trắng, không có sản phẩm | Server chưa chạy | Chạy `node server.js` |
| Đăng nhập admin không được | Chưa tạo tài khoản admin | Chạy lại `setup_mysql.sql` |

---

*Sinh viên: Đỗ Minh Huy – DH52300654 – DH52300654@student.stu.edu.vn*
