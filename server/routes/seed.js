/**
 * seed.js — Route tạm để insert lại dữ liệu có dấu tiếng Việt
 * Xóa file này sau khi seed xong
 */
const express = require('express');
const router  = express.Router();
const pool    = require('../db');

const PRODUCTS = [
    // LAPTOP
    { name: 'Laptop gaming Acer Nitro Lite 16 NL16-71G-56WQ', category: 'laptop', brand: 'ACER', oldPrice: 26790000, price: 25490000, stock: 10, img: 'assest/img/lap1.png', desc: 'Hiệu năng ổn định từ Intel Core i5 thế hệ 13 và RTX 3050, màn hình 16 inch 165Hz.', featured: 1 },
    { name: 'Laptop gaming Lenovo Legion 5 15IRX10 83LY004GVN', category: 'laptop', brand: 'LENOVO', oldPrice: 54990000, price: 52990000, stock: 5, img: 'assest/img/lap2.png', desc: 'Hiệu suất mạnh mẽ và thiết kế tinh tế từ Lenovo Legion.', featured: 1 },
    { name: 'Laptop gaming Acer Nitro ProPanel ANV15-52-72BM', category: 'laptop', brand: 'ACER', oldPrice: 38990000, price: 34990000, stock: 8, img: 'assest/img/lap3.png', desc: 'Cân bằng tốt giữa hiệu năng, chất lượng hiển thị và tản nhiệt.', featured: 1 },
    { name: 'Laptop gaming Gigabyte A16 CMHH2VN893SH', category: 'laptop', brand: 'GIGABYTE', oldPrice: 29790000, price: 27990000, stock: 7, img: 'assest/img/lap4.png', desc: 'Ngoại hình văn phòng nhưng sức mạnh lý tưởng cho gaming.', featured: 1 },
    { name: 'Laptop gaming MSI Katana 15 HX B14WEK-295VN', category: 'laptop', brand: 'MSI', oldPrice: 38790000, price: 34490000, stock: 6, img: 'assest/img/lap5.png', desc: 'Bộ vi xử lý mạnh mẽ và card đồ họa cao cấp cho gaming.', featured: 1 },
    { name: 'Laptop gaming Lenovo LOQ 15IRX10 83JE00PEVN', category: 'laptop', brand: 'LENOVO', oldPrice: 37790000, price: 35490000, stock: 4, img: 'assest/img/lap6.png', desc: 'CPU Intel Core i7-13650HX, GPU RTX 5050 8GB, 16GB RAM.', featured: 1 },
    { name: 'Laptop LG Gram Book 15U50T-G.AV56A5', category: 'laptop', brand: 'LG', oldPrice: 17790000, price: 16500000, stock: 9, img: 'assest/img/lap7.png', desc: 'Màn hình IPS 15.6 inch Full HD, RAM 16GB DDR4, chỉ nặng 1.7kg.', featured: 1 },
    // PC
    { name: 'PC Intel i5-14400F / VGA RTX 5060 Ti', category: 'pc', brand: 'GAMING', oldPrice: 28580000, price: 25990000, stock: 8, img: 'assest/img/pc1.jpg', desc: 'GIGABYTE B760M, CPU i5-14400F, VGA RTX 5060 Ti 8GB GDDR7.', featured: 1 },
    { name: 'PC Intel i5-14400F / VGA ARC B580', category: 'pc', brand: 'GAMING', oldPrice: 24020000, price: 21990000, stock: 6, img: 'assest/img/pc2.jpg', desc: 'CPU i5-14400F, VGA Intel Arc B580 12GB.', featured: 1 },
    { name: 'PC Intel Core Ultra 7 265F / VGA RTX 5070Ti', category: 'pc', brand: 'GAMING', oldPrice: 67420000, price: 66990000, stock: 3, img: 'assest/img/pc3.jpg', desc: 'CPU Intel Core Ultra 7 265F, VGA RTX 5070 Ti, RAM DDR5.', featured: 1 },
    { name: 'PC ASUS ROG Hatsune Miku Edition (Ryzen 7 9800X3D / RTX 5080)', category: 'pc', brand: 'GAMING', oldPrice: 139790000, price: 128990000, stock: 2, img: 'assest/img/pc4.png', desc: 'AMD Ryzen 7 9800X3D, VGA RTX 5080, RAM 32GB DDR5 Hatsune Miku Edition.', featured: 1 },
    { name: 'PC ASUS Extreme (Ryzen 9 9950X3D / RTX 5090)', category: 'pc', brand: 'GAMING', oldPrice: 252290000, price: 233990000, stock: 1, img: 'assest/img/pc5.png', desc: 'AMD Ryzen 9 9950X3D, VGA RTX 5090 32GB, RAM 64GB DDR5.', featured: 1 },
    { name: 'PC Intel i7-14700F / VGA RTX 3050', category: 'pc', brand: 'GAMING', oldPrice: 33120000, price: 31590000, stock: 5, img: 'assest/img/pc6.jpg', desc: 'CPU i7-14700F 20 nhân 28 luồng, VGA RTX 3050 6GB.', featured: 1 },
    // BÀN PHÍM
    { name: 'Bàn phím AULA F99 (Grey Wood V3 switch)', category: 'keyboard', brand: 'AULA', oldPrice: 1900000, price: 1490000, stock: 20, img: 'assest/img/kb1.png', desc: 'Thiết kế mới lạ, chất lượng hoàn thiện cao, trải nghiệm gõ êm ái.', featured: 1 },
    { name: 'Bàn phím cơ AKKO MOD 007B HE PC Joy of Life', category: 'keyboard', brand: 'AKKO', oldPrice: 4120000, price: 3290000, stock: 15, img: 'assest/img/kb2.png', desc: 'Phiên bản giới hạn lấy cảm hứng từ bộ phim cổ trang Joy of Life.', featured: 1 },
    { name: 'Bàn phím cơ DareU EK98L Grey Black Dream switch', category: 'keyboard', brand: 'DAREU', oldPrice: 690000, price: 590000, stock: 30, img: 'assest/img/kb3.png', desc: 'Phân khúc tầm trung đáp ứng nhu cầu giải trí và làm việc.', featured: 1 },
    { name: 'Bàn phím AULA S100 PRO TM (Brown switch)', category: 'keyboard', brand: 'AULA', oldPrice: 869000, price: 790000, stock: 25, img: 'assest/img/kb4.png', desc: 'Thiết kế nổi bật, chất liệu bền bỉ, mức giá hợp lý.', featured: 1 },
    { name: 'Bàn phím Razer BlackWidow V4 75% Phantom White', category: 'keyboard', brand: 'RAZER', oldPrice: null, price: 5390000, stock: 12, img: 'assest/img/kb5.png', desc: 'Layout 75%, thiết kế Phantom White bán trong suốt với LED RGB.', featured: 1 },
    // CHUỘT
    { name: 'Chuột Logitech G102 LightSync White', category: 'mouse', brand: 'LOGITECH', oldPrice: 700000, price: 410000, stock: 50, img: 'assest/img/mouse5.jpg', desc: 'Led RGB 16.8 triệu màu, đồng bộ LIGHTSYNC.', featured: 1 },
    { name: 'Chuột Razer Viper V4 Pro Trắng (Không dây)', category: 'mouse', brand: 'RAZER', oldPrice: null, price: 4490000, stock: 10, img: 'assest/img/mouse1.jpg', desc: 'Phiên bản trắng sang trọng, công nghệ mạnh nhất cho eSports.', featured: 1 },
    { name: 'Chuột Logitech G Pro X Superlight 2 SE White', category: 'mouse', brand: 'LOGITECH', oldPrice: 3190000, price: 2740000, stock: 15, img: 'assest/img/mouse2.jpg', desc: 'Siêu nhẹ, cảm biến HERO 2, công nghệ LIGHTSPEED không dây.', featured: 1 },
    { name: 'Chuột DareU EM911T RGB Trắng (Không dây)', category: 'mouse', brand: 'DAREU', oldPrice: 690000, price: 400000, stock: 40, img: 'assest/img/mouse3.jpg', desc: 'Thiết kế trẻ trung, gọn nhẹ, kết nối linh hoạt.', featured: 1 },
    { name: 'Chuột DareU EM901X RGB Superlight Wireless Pink', category: 'mouse', brand: 'DAREU', oldPrice: 1090000, price: 700000, stock: 20, img: 'assest/img/mouse.jpg', desc: '6 nút bấm, tuổi thọ 10 triệu click, thiết kế đối xứng 86g.', featured: 1 },
    { name: 'Chuột Logitech G502 X Plus LightSpeed White', category: 'mouse', brand: 'LOGITECH', oldPrice: 3890000, price: 3490000, stock: 8, img: 'assest/img/mouse4.png', desc: 'Lightforce hybrid switch, LIGHTSPEED không dây, cảm biến Hero 25K.', featured: 1 },
    // MÀN HÌNH
    { name: 'Màn hình E-DRA EGM25F260PVS 25" IPS 260Hz', category: 'monitor', brand: 'E-DRA', oldPrice: 2990000, price: 2890000, stock: 15, img: 'assest/img/monitor1.jpg', desc: 'FAST IPS Full HD 260Hz, kích thước 25 inch.', featured: 1 },
    { name: 'Màn hình ViewSonic VX2528 25" IPS 180Hz GSync', category: 'monitor', brand: 'ViewSonic', oldPrice: 3790000, price: 2990000, stock: 12, img: 'assest/img/monitor2.jpg', desc: 'Tần số quét 180Hz và công nghệ GSync.', featured: 1 },
    { name: 'Màn hình Asus TUF Gaming VG249QE5A 24" IPS 146Hz', category: 'monitor', brand: 'Asus TUF GAMING', oldPrice: 3990000, price: 2590000, stock: 10, img: 'assest/img/scr.jpg', desc: '24 inch IPS 146Hz, nhiều tính năng gaming hiện đại.', featured: 1 },
    { name: 'Màn hình MSI MPG 272QRF X36 27" 2K 360Hz GSync', category: 'monitor', brand: 'MSI', oldPrice: 21990000, price: 21490000, stock: 5, img: 'assest/img/monitor3.jpg', desc: '27 inch WQHD Rapid IPS 360Hz cho eSports.', featured: 1 },
    { name: 'Màn hình MSI MAG 272QP QD-OLED 27" 2K 240Hz', category: 'monitor', brand: 'MSI', oldPrice: 23990000, price: 14490000, stock: 7, img: 'assest/img/monitor4.jpg', desc: 'QD-OLED thế hệ mới, độ đen sâu, phản hồi siêu nhanh.', featured: 1 },
    { name: 'Màn hình AOC Q27G4K 27" Fast IPS 2K 420Hz', category: 'monitor', brand: 'AOC', oldPrice: 9690000, price: 9090000, stock: 8, img: 'assest/img/monitor5.jpg', desc: '27 inch QHD Fast IPS 420Hz.', featured: 1 },
    { name: 'Màn hình cong AOC C32G42ZE 32" 260Hz', category: 'monitor', brand: 'AOC', oldPrice: 5490000, price: 4590000, stock: 10, img: 'assest/img/monitor6.jpg', desc: '32 inch cong 1500R, tấm nền VA sống động.', featured: 1 },
    { name: 'Màn hình Acer KG271U W3 27" IPS 2K 240Hz', category: 'monitor', brand: 'Acer', oldPrice: 6990000, price: 4690000, stock: 9, img: 'assest/img/monitor7.jpg', desc: '27 inch 2K IPS 240Hz.', featured: 1 },
    { name: 'Màn hình cong LG 40U990A-W 40" 4K 120Hz USBC', category: 'monitor', brand: 'LG', oldPrice: 47990000, price: 40990000, stock: 3, img: 'assest/img/monitor8.jpg', desc: '40 inch 5K2K Nano IPS Black 120Hz.', featured: 1 },
    { name: 'Màn hình Asus ROG Strix XG27ACMS 27" Fast IPS 2K 320Hz', category: 'monitor', brand: 'Asus TUF GAMING', oldPrice: 9490000, price: 8590000, stock: 6, img: 'assest/img/monitor9.jpg', desc: '27 inch QHD Fast IPS 320Hz.', featured: 1 },
    // RAM
    { name: 'RAM Corsair Dominator Titanium Black 96GB (2x48GB) DDR5 6600', category: 'ram', brand: 'Corsair', oldPrice: 39490000, price: 38590000, stock: 4, img: 'assest/img/ram1.png', desc: 'Tiêu chuẩn cao nhất, kiểm tra nghiêm ngặt cho ép xung.', featured: 1 },
    { name: 'RAM Kingmax Blade X 1x16GB DDR4 3200MHz', category: 'ram', brand: 'Kingmax', oldPrice: 4990000, price: 4690000, stock: 20, img: 'assest/img/ram2.png', desc: 'Hiệu năng ổn định, phù hợp PC gaming 1080p.', featured: 1 },
    { name: 'RAM Corsair Dominator Titanium White 64GB (2x32GB) DDR5 6000', category: 'ram', brand: 'Corsair', oldPrice: 31990000, price: 24490000, stock: 5, img: 'assest/img/ram3.png', desc: 'Tương thích Intel XMP 3.0 và AMD EXPO.', featured: 1 },
    { name: 'RAM Corsair Vengeance RGB White 32GB (2x16GB) DDR5 5600', category: 'ram', brand: 'Corsair', oldPrice: null, price: 5690000, stock: 15, img: 'assest/img/ram4.png', desc: '32GB DDR5 5600MHz RGB trắng sang trọng.', featured: 1 },
    { name: 'RAM Adata XPG Lancer 1x16GB DDR5 6000MHz', category: 'ram', brand: 'Adata', oldPrice: 5490000, price: 4490000, stock: 18, img: 'assest/img/ram5.png', desc: 'DDR5 6000MHz hiệu năng cao.', featured: 1 },
    { name: 'RAM V-Color Skywalker Plus 1x8GB DDR4 3600 RGB White', category: 'ram', brand: 'Skywalker', oldPrice: 1690000, price: 1290000, stock: 25, img: 'assest/img/ram6.png', desc: 'RGB trắng, DDR4 3600MHz.', featured: 1 },
    { name: 'RAM Kingston FURY Renegade RGB 48GB (2x24GB) DDR5 8000 Limited', category: 'ram', brand: 'Kingston', oldPrice: null, price: 10990000, stock: 6, img: 'assest/img/ram7.png', desc: 'Limited Edition, DDR5 8000MHz, RGB.', featured: 1 },
    { name: 'RAM Kingston Fury Beast 1x8GB DDR4 3600 RGB', category: 'ram', brand: 'Kingston', oldPrice: null, price: 890000, stock: 30, img: 'assest/img/ram8.png', desc: 'DDR4 3600MHz RGB.', featured: 1 },
    // VGA
    { name: 'VGA ASUS ROG Astral RTX 5080 16GB GDDR7 Hatsune Miku Edition', category: 'vga', brand: 'ASUS', oldPrice: null, price: 54120000, stock: 3, img: 'assest/img/vga1.png', desc: 'RTX 5080 16GB GDDR7, 3 quạt, DirectX 12 Ultimate.', featured: 1 },
    { name: 'VGA ZOTAC Gaming RTX 5070 AMP White Edition', category: 'vga', brand: 'ZOTAC', oldPrice: 19990000, price: 18990000, stock: 7, img: 'assest/img/vga2.png', desc: 'RTX 5070 toàn trắng, kiến trúc NVIDIA Blackwell.', featured: 1 },
    { name: 'VGA ASUS ROG Astral RTX 5090 32GB GDDR7 OC Edition', category: 'vga', brand: 'ASUS', oldPrice: 135000000, price: 134990000, stock: 2, img: 'assest/img/vga3.png', desc: 'RTX 5090 32GB GDDR7, 4 quạt, DLSS 4.', featured: 1 },
    { name: 'VGA MSI RTX 5090 Lightning Z 32GB', category: 'vga', brand: 'MSI', oldPrice: 209500000, price: 199990000, stock: 1, img: 'assest/img/vga4.jpg', desc: 'RTX 5090 32GB, DisplayPort 2.1 x3.', featured: 1 },
    { name: 'VGA Gigabyte Radeon RX 7900 XTX Aorus Elite 24G', category: 'vga', brand: 'GIGABYTE', oldPrice: null, price: 33990000, stock: 5, img: 'assest/img/vga5.jpg', desc: 'AMD Radeon RX 7900 XTX 24GB AORUS Elite.', featured: 1 },
    // TAI NGHE
    { name: 'Tai nghe HyperX Cloud Earbuds II Red', category: 'headphone', brand: 'HYPERX', oldPrice: 1090000, price: 750000, stock: 20, img: 'assest/img/hp1.jpg', desc: 'In-ear chất lượng cao, cải tiến về thiết kế và âm thanh.', featured: 1 },
    { name: 'Tai nghe không dây AKKO GH300 White', category: 'headphone', brand: 'AKKO', oldPrice: 1190000, price: 890000, stock: 15, img: 'assest/img/ear.jpg', desc: 'Không dây trùm tai, kết nối linh hoạt.', featured: 1 },
    { name: 'Tai nghe không dây Logitech G325 Lightspeed White', category: 'headphone', brand: 'Logitech', oldPrice: 2790000, price: 2390000, stock: 10, img: 'assest/img/hp2.jpg', desc: '212g nhẹ nhàng, LIGHTSPEED + Bluetooth.', featured: 1 },
    // MICRO
    { name: 'Micro HyperX QuadCast 2 Black', category: 'mic', brand: 'HyperX', oldPrice: 4190000, price: 3750000, stock: 10, img: 'assest/img/micro.png', desc: 'Micro Stream cao cấp cho streamer, chất lượng phòng thu.', featured: 1 },
    { name: 'Micro HyperX FlipCast', category: 'mic', brand: 'HyperX', oldPrice: null, price: 6000000, stock: 6, img: 'assest/img/micro1.jpg', desc: 'Dynamic mic, USB + XLR cho streamer và podcaster.', featured: 1 },
    // TAY CẦM
    { name: 'Tay cầm DareU H105 Wireless Trắng Tím', category: 'ps', brand: 'DareU', oldPrice: 799000, price: 650000, stock: 25, img: 'assest/img/tc.png', desc: 'Không dây, Dual motor, Motion Control.', featured: 1 },
    { name: 'Tay cầm Logitech G29 Driving Force', category: 'ps', brand: 'Logitech', oldPrice: 7799000, price: 6930000, stock: 5, img: 'assest/img/tc1.jpg', desc: 'Vô lăng racing Dual motor, lực feedback chân thực.', featured: 1 },
    { name: 'Tay cầm Sony PS5 DualSense White', category: 'ps', brand: 'Sony', oldPrice: null, price: 1990000, stock: 20, img: 'assest/img/tc2.jpg', desc: 'Haptic Feedback, Adaptive Trigger.', featured: 1 },
    { name: 'Tay cầm Microsoft Xbox One S', category: 'ps', brand: 'Microsoft', oldPrice: 1990000, price: 1600000, stock: 15, img: 'assest/img/tc3.jpg', desc: 'Dual motor + Impulse Triggers, Bluetooth.', featured: 1 },
];

// GET /api/seed — chạy 1 lần để insert lại dữ liệu có dấu
router.get('/', async (req, res) => {
    const key = req.query.key;
    if (key !== 'luisgaf2026') return res.status(403).json({ error: 'Forbidden' });

    try {
        const conn = await pool.getConnection();
        await conn.beginTransaction();

        // Xóa sản phẩm cũ
        await conn.execute('DELETE FROM ChiTietDonHang WHERE 1=1');
        await conn.execute('DELETE FROM SanPham WHERE 1=1');
        await conn.execute('ALTER TABLE SanPham AUTO_INCREMENT = 1');
        for (const p of PRODUCTS) {
            const [dmRows] = await conn.execute('SELECT id FROM DanhMuc WHERE slug = ?', [p.category]);
            if (!dmRows.length) continue;
            const danhmuc_id = dmRows[0].id;

            let thuonghieu_id = null;
            if (p.brand) {
                const [thRows] = await conn.execute('SELECT id FROM ThuongHieu WHERE tenthuonghieu = ?', [p.brand]);
                if (thRows.length) {
                    thuonghieu_id = thRows[0].id;
                } else {
                    const [ins] = await conn.execute('INSERT INTO ThuongHieu (tenthuonghieu) VALUES (?)', [p.brand]);
                    thuonghieu_id = ins.insertId;
                }
            }

            await conn.execute(`
                INSERT INTO SanPham (tensp, danhmuc_id, thuonghieu_id, giagoc, giaban, soluongtonkho, hinhanh, mota, noibat, trangthai)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            `, [p.name, danhmuc_id, thuonghieu_id, p.oldPrice || null, p.price, p.stock, p.img, p.desc, p.featured]);
        }

        await conn.commit();
        conn.release();

        res.json({ success: true, total: PRODUCTS.length, message: 'Seed thành công!' });
    } catch (err) {
        console.error('Seed error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/seed/admin — tạo tài khoản admin trên Railway
router.get('/admin', async (req, res) => {
    const key = req.query.key;
    if (key !== 'luisgaf2026') return res.status(403).json({ error: 'Forbidden' });
    try {
        const bcrypt = require('bcryptjs');
        const hash   = await bcrypt.hash('123456', 10);
        await pool.execute(`
            INSERT INTO NguoiDung (email, matkhau, hoten, role)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE matkhau = VALUES(matkhau), role = VALUES(role)
        `, ['dominhhuy', hash, 'Admin', 'admin']);
        res.json({ success: true, message: 'Admin đã được tạo: dominhhuy / 123456' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
