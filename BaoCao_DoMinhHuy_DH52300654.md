# TRƯỜNG ĐẠI HỌC CÔNG NGHỆ SÀI GÒN
## KHOA CÔNG NGHỆ THÔNG TIN
### THỰC TẬP CHUYÊN NGÀNH

---

# BÁO CÁO TOÀN VĂN

**Đề tài: XÂY DỰNG WEBSITE QUẢN LÝ THIẾT BỊ ĐIỆN TỬ**

**Người hướng dẫn:** Thầy Huỳnh Quang Đức

**Sinh viên thực hiện:** Đỗ Minh Huy

**Mã số sinh viên:** DH52300654

**TP.HCM – NĂM 2026**

---

## PHẦN 1. TỔNG QUAN

### 1.1. Lý do chọn đề tài

Thị trường thiết bị điện tử và phụ kiện gaming tại Việt Nam đang phát triển mạnh mẽ. Nhu cầu mua sắm trực tuyến các sản phẩm như bàn phím cơ, chuột, tai nghe, RAM, VGA ngày càng tăng cao, đòi hỏi các cửa hàng phải có hệ thống thương mại điện tử để tiếp cận khách hàng hiệu quả hơn.

Hiện nay, nhiều cửa hàng vẫn quản lý bán hàng thủ công hoặc chỉ dựa vào mạng xã hội, dẫn đến khó kiểm soát tồn kho, đơn hàng và doanh thu. Vì vậy, việc xây dựng một website thương mại điện tử tích hợp đầy đủ chức năng quản trị là cần thiết.

### 1.2. Mục đích

Xây dựng hệ thống website thương mại điện tử chuyên biệt phục vụ kinh doanh các thiết bị gaming, tích hợp chức năng quản trị và thống kê doanh thu, giúp cửa hàng vận hành hiệu quả và chuyên nghiệp hơn.

### 1.3. Mục tiêu

**1.3.1. Xây dựng giao diện web hiện đại**
- Banner quảng cáo động giới thiệu các dòng thiết bị điện tử mới nhất.
- Thanh điều hướng danh mục sản phẩm: bàn phím, chuột, tai nghe, laptop,...
- Giao diện tương thích tốt trên cả máy tính lẫn thiết bị di động (responsive).

**1.3.2. Xây dựng trang người dùng và luồng mua sắm**
- Menu danh mục sản phẩm, lọc theo giá và thương hiệu.
- Xem chi tiết sản phẩm: hình ảnh, giá cả, thông số kỹ thuật, mô tả, **thời hạn bảo hành** và nút thêm vào giỏ hàng.
- Tìm kiếm sản phẩm bằng từ khóa.
- Trang **thu cũ đổi mới** với bảng giá thu mua thiết bị gaming cũ theo hãng và tình trạng bảo hành.
- Trang **tra cứu bảo hành** theo mã đơn hàng và số điện thoại.

**1.3.3. Xây dựng hệ thống xác thực tài khoản**
- Đăng ký, đăng nhập cho khách hàng và quản trị viên.
- Phân quyền truy cập cho 2 loại tài khoản (khách hàng và admin).

**1.3.4. Xây dựng giỏ hàng và quản lý đơn hàng**
- Giỏ hàng: xem sản phẩm, thay đổi số lượng và tự động cập nhật tổng tiền theo thời gian thực.
- Luồng đặt hàng hoàn chỉnh, tự động lưu thông tin đơn hàng vào cơ sở dữ liệu.
- Xem trạng thái đơn hàng theo mã đơn và số điện thoại.

**1.3.5. Xây dựng trang quản trị hệ thống**
- Quản lý sản phẩm: thêm, xóa, sửa thông tin thiết bị điện tử, bao gồm **thời hạn bảo hành** từng sản phẩm.
- Quản lý đơn hàng: tiếp nhận, kiểm tra và cập nhật trạng thái, **tự động trừ/hoàn trả tồn kho**.
- Quản lý kho: theo dõi số lượng tồn kho, cảnh báo sắp hết hàng (≤ 5).
- Chỉ cho phép tài khoản quản trị viên truy cập.

**1.3.6. Tích hợp thống kê và báo cáo doanh thu**
- Thống kê doanh thu theo ngày, tuần, tháng, năm bằng biểu đồ trực quan (Chart.js).
- Thống kê top sản phẩm bán chạy nhất.

### 1.4. Mô tả tổng quan hệ thống

Hệ thống "LuisGaf Store – Website Thiết Bị Điện Tử" bao gồm 5 nhóm chức năng chính:

1. **Hiển thị trang chủ và điều hướng:** banner trượt (Slider), các khối sản phẩm bán chạy theo danh mục, danh mục nổi bật, tin tức và thanh menu danh mục.
2. **Tìm kiếm, lọc và xem sản phẩm:** nhập từ khóa hoặc chọn thương hiệu và khoảng giá; kết quả trả về không cần tải lại trang; xem chi tiết sản phẩm.
3. **Giỏ hàng và đặt hàng:** thêm vào giỏ, tăng/giảm số lượng, tổng tiền tự cập nhật, điền thông tin giao hàng và bấm "Đặt hàng".
4. **Tra cứu đơn hàng:** tra bằng mã đơn và số điện thoại, xem trạng thái xử lý.
5. **Xác thực tài khoản và quản trị:** đăng ký, đăng nhập, phân quyền; quản lý sản phẩm, đơn hàng, kho và xem biểu đồ doanh thu.

**Phạm vi thực hiện:**
- Khách hàng: xem banner, danh mục sản phẩm, lọc theo tiêu chí, đặt hàng và theo dõi đơn hàng.
- Quản trị viên: quản lý sản phẩm, đơn hàng, khách hàng, tồn kho và theo dõi doanh thu.

---

## PHẦN 2. MÔ HÌNH HỆ THỐNG

### 2.1. Kiến trúc hệ thống

Hệ thống được xây dựng theo mô hình **Client-Server 3 lớp**:

| Lớp | Thành phần | Công nghệ |
|---|---|---|
| Presentation (Giao diện) | Trình duyệt web | HTML5, CSS3, JavaScript |
| Business Logic (Xử lý) | Web Server | Node.js + Express |
| Data (Dữ liệu) | Database Server | MySQL 8.0 |

**Luồng hoạt động:**
1. Người dùng thao tác trên trình duyệt → gửi HTTP Request lên server.
2. Server (Node.js/Express) xử lý logic nghiệp vụ, xác thực JWT.
3. Server truy vấn MySQL, trả về JSON.
4. Frontend nhận JSON, cập nhật giao diện động (không reload trang).

### 2.2. Mô hình dữ liệu (ERD)

Cơ sở dữ liệu **ThietBiDienTu** trên MySQL gồm 7 bảng chính:

**Bảng NguoiDung**

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | INT AUTO_INCREMENT | PK | Mã người dùng |
| email | VARCHAR(150) | NOT NULL, UNIQUE | Tên đăng nhập / email |
| matkhau | VARCHAR(255) | NOT NULL | Mật khẩu đã mã hóa (bcrypt) |
| hoten | VARCHAR(100) | NULL | Họ và tên |
| sodienthoai | VARCHAR(15) | NULL | Số điện thoại |
| role | ENUM('admin','khach') | DEFAULT 'khach' | Vai trò |
| ngaytao | DATETIME | DEFAULT NOW() | Ngày tạo tài khoản |

**Bảng DanhMuc**

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | INT AUTO_INCREMENT | PK | Mã danh mục |
| tendanhmuc | VARCHAR(100) | NOT NULL | Tên danh mục |
| slug | VARCHAR(50) | NOT NULL, UNIQUE | Mã ngắn dùng trên URL |

**Bảng SanPham**

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | INT AUTO_INCREMENT | PK | Mã sản phẩm |
| tensp | VARCHAR(255) | NOT NULL | Tên sản phẩm |
| danhmuc_id | INT | FK → DanhMuc | Danh mục |
| thuonghieu_id | INT | FK → ThuongHieu | Thương hiệu |
| giagoc | DECIMAL(18,0) | NULL | Giá gốc |
| giaban | DECIMAL(18,0) | NOT NULL | Giá bán |
| soluongtonkho | INT | DEFAULT 0 | Số lượng tồn kho |
| hinhanh | VARCHAR(255) | NULL | Đường dẫn hình ảnh |
| mota | TEXT | NULL | Mô tả sản phẩm |
| noibat | TINYINT(1) | DEFAULT 0 | Hiển thị ở mục bán chạy |
| trangthai | TINYINT(1) | DEFAULT 1 | 1=đang bán, 0=ẩn |
| baohanh | VARCHAR(100) | NULL | Thời hạn bảo hành (vd: 12 tháng, 24 tháng) |

**Bảng DonHang**

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | INT AUTO_INCREMENT | PK | Mã đơn (nội bộ) |
| madon | VARCHAR(20) | NOT NULL, UNIQUE | Mã tra cứu (DH01, DH02...) |
| tennguoinhan | VARCHAR(100) | NOT NULL | Tên người nhận |
| sodienthoai | VARCHAR(15) | NOT NULL | SĐT nhận hàng |
| diachi | VARCHAR(255) | NOT NULL | Địa chỉ giao hàng |
| phuongthucthanhtoan | VARCHAR(50) | NOT NULL | COD / Chuyển khoản |
| tongtien | DECIMAL(18,0) | NOT NULL | Tổng tiền |
| trangthaidonhang | VARCHAR(50) | DEFAULT 'Chờ xác nhận' | Trạng thái |
| ngaydat | DATETIME | DEFAULT NOW() | Ngày đặt |

**Bảng ChiTietDonHang**

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | INT AUTO_INCREMENT | PK | Mã dòng |
| donhang_id | INT | FK → DonHang | Đơn hàng |
| sanpham_id | INT | FK → SanPham | Sản phẩm |
| soluongmua | INT | NOT NULL | Số lượng mua |
| giamua | DECIMAL(18,0) | NOT NULL | Giá tại thời điểm mua |

### 2.3. Mô hình xác thực và phân quyền

Hệ thống sử dụng **JWT (JSON Web Token)** để xác thực:

1. Người dùng đăng nhập → server kiểm tra email + password (bcrypt).
2. Nếu hợp lệ → tạo JWT chứa `{id, email, name, role}`, thời hạn 7 ngày.
3. Client lưu token vào `localStorage`, đính kèm vào header `Authorization: Bearer <token>`.
4. Server middleware kiểm tra token → xác định role → cho phép hoặc từ chối.

**Phân quyền:**
- `role = 'khach'`: truy cập trang mua sắm, giỏ hàng, đặt hàng, tra cứu đơn.
- `role = 'admin'`: truy cập thêm trang quản trị (`/admin.html`).

### 2.4. Cơ chế đặt hàng và trừ tồn kho

Khi khách bấm "Đặt hàng", server thực hiện **Transaction**:

```
BEGIN TRANSACTION
  1. INSERT INTO DonHang (thông tin giao hàng, tổng tiền, trạng thái = 'Chờ xác nhận')
  2. FOR mỗi sản phẩm:
       INSERT INTO ChiTietDonHang (giamua = giá tại thời điểm đặt)
  3. Khi admin xác nhận (chuyển sang 'Đã xác nhận'):
       UPDATE SanPham SET soluongtonkho = GREATEST(0, soluongtonkho - soluongmua)
  4. Nếu hủy từ trạng thái đã xác nhận:
       Hoàn trả tồn kho
COMMIT / ROLLBACK nếu có lỗi
```

---

## PHẦN 3. TRIỂN KHAI HỆ THỐNG

### 3.1. Công nghệ và công cụ sử dụng

| Thành phần | Công nghệ | Mục đích |
|---|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+) | Giao diện người dùng |
| Backend | Node.js v18+, Express.js | Xử lý API, logic nghiệp vụ |
| Database | MySQL 8.0 | Lưu trữ dữ liệu |
| Xác thực | JWT (jsonwebtoken), bcryptjs | Đăng nhập, phân quyền |
| Biểu đồ | Chart.js (CDN) | Vẽ biểu đồ doanh thu |
| Icon | FontAwesome 7, Bootstrap Icons | Icon giao diện |
| Font | Google Fonts (Roboto) | Chữ |
| Deploy Backend | Railway.app | Cloud hosting Node.js + MySQL |
| Quản lý code | Git + GitHub | Quản lý phiên bản |

### 3.2. Cấu trúc thư mục dự án

```
project/
├── assest/
│   ├── css/          ← CSS toàn trang
│   ├── javascript/   ← JS xử lý giao diện
│   └── img/          ← Hình ảnh sản phẩm
├── server/
│   ├── routes/
│   │   ├── products.js   ← API sản phẩm
│   │   ├── orders.js     ← API đơn hàng
│   │   ├── auth.js       ← API đăng nhập/đăng ký
│   │   ├── admin.js      ← API quản trị
│   │   └── profile.js    ← API thông tin cá nhân
│   ├── middleware/
│   │   └── auth.js       ← Kiểm tra JWT
│   ├── db.js             ← Kết nối MySQL
│   ├── server.js         ← Entry point
│   └── setup_mysql.sql   ← Script tạo DB
├── index.html            ← Trang chủ
├── store.html            ← Danh sách sản phẩm
├── product.html          ← Chi tiết sản phẩm
├── cart-detail.html      ← Giỏ hàng
├── checkout.html         ← Đặt hàng
├── order-tracking.html   ← Tra cứu đơn
├── admin.html            ← Trang quản trị
├── trade-in.html         ← Thu cũ đổi mới
└── warranty.html         ← Tra cứu bảo hành
```

### 3.3. Mô tả giao diện và luồng dữ liệu

**Trang chủ (index.html)**
- Đầu vào: Không có (tải trang).
- Xử lý: `home.js` gọi `GET /api/products` → lọc theo category → render card sản phẩm.
- Đầu ra: Banner slider, 3 khối sản phẩm bán chạy, danh mục nổi bật với số lượng sản phẩm.

**Danh sách sản phẩm (store.html)**
- Đầu vào: URL params (`?category=laptop&search=acer`), bộ lọc thương hiệu, khoảng giá.
- Xử lý: `store.js` gọi `GET /api/products?category=...` → filter client-side → phân trang 8 sản phẩm/trang.
- Đầu ra: Lưới sản phẩm có lọc, sắp xếp, phân trang; badge "HẾT HÀNG" nếu tồn kho = 0.

**Chi tiết sản phẩm (product.html)**
- Đầu vào: URL param `?id=1`.
- Xử lý: `product-detail.js` gọi `GET /api/products/:id`.
- Đầu ra: Ảnh, tên, giá, mô tả, tồn kho, **thời hạn bảo hành** (màu xanh, icon khiên). Nếu `stock = 0` → hiển thị "Hết hàng", khóa nút.

**Trang thu cũ đổi mới (trade-in.html)**
- Đầu vào: Không có.
- Đầu ra: Bảng giá thu mua thiết bị gaming cũ phân theo 6 danh mục (VGA, CPU, RAM, SSD, Laptop, Phụ kiện) với tab chuyển đổi, phân biệt hết BH / còn BH.

**Trang tra cứu bảo hành (warranty.html)**
- Đầu vào: Số điện thoại + mã đơn hàng.
- Xử lý: Gọi `GET /api/orders/:code?phone=...` → lấy danh sách sản phẩm trong đơn kèm trường `baohanh`.
- Đầu ra: Mỗi sản phẩm hiển thị ngày mua, thời hạn bảo hành, ngày hết hạn, số ngày còn lại. Badge **Còn bảo hành** (xanh) / **Hết bảo hành** (đỏ) / **Không có bảo hành** (xám).

**Đặt hàng (checkout.html)**
- Đầu vào: Thông tin giao hàng (tên, SĐT, địa chỉ), phương thức thanh toán.
- Xử lý: `checkout.js` gọi `POST /api/orders` → server tạo DonHang + ChiTietDonHang.
- Đầu ra: Thông báo "Đặt hàng thành công" kèm mã đơn hàng. Nếu đã đăng nhập và lưu thông tin cá nhân → tự điền form.

**Trang quản trị (admin.html)**
- Tab Thống kê: `GET /api/admin/revenue?type=month` → vẽ Line Chart + Bar Chart.
- Tab Sản phẩm: CRUD sản phẩm qua modal form; lọc tồn kho thấp.
- Tab Đơn hàng: Lọc theo trạng thái; cập nhật trạng thái → tự động trừ/hoàn trả tồn kho.
- Tab Khách hàng: Hiển thị cả khách có tài khoản lẫn khách vãng lai.

### 3.4. Triển khai trực tuyến

| | Local | Cloud |
|---|---|---|
| Website | http://localhost:3000 | https://dominhhuy-dh52300654.up.railway.app |
| Admin | http://localhost:3000/admin.html | https://dominhhuy-dh52300654.up.railway.app/admin.html |
| Backend | Node.js local | Railway.app |
| Database | MySQL localhost | Railway MySQL |

---

## PHẦN 4. THỰC THI (CODE)

### 4.1. Kết nối Database (db.js)

```javascript
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host:     process.env.DB_HOST || 'localhost',
    port:     process.env.DB_PORT || 3308,
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
    database: process.env.DB_NAME || 'ThietBiDienTu',
    waitForConnections: true,
    connectionLimit: 10,
});
module.exports = pool;
```

### 4.2. API Lấy sản phẩm (routes/products.js)

```javascript
router.get('/', async (req, res) => {
    const category = req.query.category;
    let query = `
        SELECT sp.id, sp.tensp AS name, dm.slug AS category,
               th.tenthuonghieu AS brand, sp.giaban AS price,
               sp.giagoc AS oldPrice, sp.hinhanh AS img,
               sp.soluongtonkho AS stock
        FROM SanPham sp
        JOIN DanhMuc dm ON sp.danhmuc_id = dm.id
        LEFT JOIN ThuongHieu th ON sp.thuonghieu_id = th.id
        WHERE sp.trangthai = 1
    `;
    const params = [];
    if (category) { query += ' AND dm.slug = ?'; params.push(category); }
    query += ' ORDER BY sp.id';
    const [rows] = await pool.execute(query, params);
    res.json(rows.map(formatProduct));
});
```

### 4.3. API Đặt hàng (routes/orders.js)

```javascript
router.post('/', async (req, res) => {
    const { name, phone, address, payment, items } = req.body;
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [[{ total }]] = await conn.execute(
            'SELECT COUNT(*) AS total FROM DonHang'
        );
        const madon = 'DH' + String(total + 1).padStart(2, '0');
        const tongtien = items.reduce((s, i) =>
            s + parseInt(i.price.replace(/\D/g,'')) * i.qty, 0);
        const [result] = await conn.execute(
            `INSERT INTO DonHang (madon,tennguoinhan,sodienthoai,
             diachi,phuongthucthanhtoan,tongtien,trangthaidonhang)
             VALUES (?,?,?,?,?,?,'Chờ xác nhận')`,
            [madon, name, phone, address, payment, tongtien]
        );
        for (const item of items) {
            await conn.execute(
                'INSERT INTO ChiTietDonHang VALUES (NULL,?,?,?,?)',
                [result.insertId, item.id, item.qty,
                 parseInt(item.price.replace(/\D/g,''))]
            );
        }
        await conn.commit();
        res.json({ success: true, madon });
    } catch (err) {
        await conn.rollback();
        res.status(500).json({ error: err.message });
    } finally { conn.release(); }
});
```

### 4.4. Middleware xác thực JWT

```javascript
function authMiddleware(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Chưa đăng nhập' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ error: 'Token không hợp lệ' });
    }
}
```

### 4.5. Tải sản phẩm trang chủ (home.js)

```javascript
async function init() {
    const apiBase = window.location.hostname === 'localhost'
        ? 'http://localhost:3000'
        : 'https://dominhhuy-dh52300654.up.railway.app';
    const res = await fetch(`${apiBase}/api/products`);
    const products = await res.json();
    window.products = products;
    document.querySelectorAll('.product-section[data-home-category]')
        .forEach(section => {
            const cat = section.dataset.homeCategory;
            const track = section.querySelector('.product-slider__track');
            const filtered = products.filter(p => p.category === cat);
            track.innerHTML = filtered.map(productCardHtml).join('');
        });
}
```

---

## PHẦN 5. TỔNG KẾT

### 5.1. Kết quả đạt được

| STT | Chức năng | Kết quả |
|---|---|---|
| 1 | Giao diện trang chủ với banner slider | Hoàn thành |
| 2 | Danh sách sản phẩm, lọc, tìm kiếm | Hoàn thành |
| 3 | Chi tiết sản phẩm, hiển thị tồn kho, bảo hành | Hoàn thành |
| 4 | Giỏ hàng (localStorage) | Hoàn thành |
| 5 | Đặt hàng, lưu DB | Hoàn thành |
| 6 | Đăng ký / Đăng nhập, JWT | Hoàn thành |
| 7 | Phân quyền admin/khách | Hoàn thành |
| 8 | Tra cứu đơn hàng | Hoàn thành |
| 9 | Trang admin – Thống kê doanh thu (Chart.js) | Hoàn thành |
| 10 | Trang admin – Quản lý sản phẩm | Hoàn thành |
| 11 | Trang admin – Quản lý đơn hàng | Hoàn thành |
| 12 | Tự động trừ tồn kho khi xác nhận đơn | Hoàn thành |
| 13 | Thời hạn bảo hành từng sản phẩm | Hoàn thành |
| 14 | Tra cứu bảo hành theo mã đơn | Hoàn thành |
| 15 | Trang thu cũ đổi mới với bảng giá | Hoàn thành |
| 16 | Thông tin cá nhân, tự điền form checkout | Hoàn thành |
| 17 | Deploy trực tuyến trên Railway | Hoàn thành |
| 18 | Responsive mobile | Cơ bản |

### 5.2. Những điểm chưa hoàn thiện

- **Thanh toán trực tuyến:** chưa tích hợp cổng thanh toán thực tế (VNPay, Momo), hiện chỉ hỗ trợ COD và chuyển khoản thủ công.
- **Đăng nhập Google/Facebook:** giao diện có nút nhưng chưa tích hợp OAuth thực tế.
- **Quên mật khẩu:** chưa gửi email reset.
- **Giỏ hàng lưu localStorage:** chưa đồng bộ giỏ hàng lên server khi đăng nhập.
- **Đánh giá sản phẩm:** chưa có chức năng review/rating.
- **Responsive mobile:** một số trang admin chưa tối ưu trên điện thoại.

### 5.3. Hướng phát triển tương lai

1. **Tích hợp thanh toán trực tuyến:** VNPay, Momo, ZaloPay.
2. **Đăng nhập mạng xã hội:** OAuth2 với Google và Facebook.
3. **Thông báo real-time:** Socket.io để admin nhận thông báo đơn mới ngay lập tức.
4. **Chương trình khách hàng thân thiết:** tích điểm, mã giảm giá, voucher.
5. **Đánh giá sản phẩm:** cho phép khách đã mua để lại review và rating.
6. **Tối ưu SEO:** server-side rendering để cải thiện thứ hạng tìm kiếm.

---

**Sinh viên thực hiện**

Đỗ Minh Huy – DH52300654

Trường Đại học Công Nghệ Sài Gòn – Khoa Công Nghệ Thông Tin – 2026
