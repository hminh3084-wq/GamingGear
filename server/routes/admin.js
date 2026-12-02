const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Tất cả route admin đều cần xác thực + quyền admin
router.use(authMiddleware, adminMiddleware);

// ── Thống kê tổng quan ────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
    try {
        const today = new Date().toISOString().slice(0, 10);

        const [[{ doanhThuHomNay }]] = await pool.execute(`
            SELECT COALESCE(SUM(tongtien), 0) AS doanhThuHomNay
            FROM DonHang WHERE DATE(ngaydat) = ? AND trangthaidonhang != 'Đã hủy'
        `, [today]);

        const [[{ donHangMoi }]] = await pool.execute(`
            SELECT COUNT(*) AS donHangMoi FROM DonHang WHERE trangthaidonhang = 'Chờ xác nhận'
        `);

        const [[{ sapHetHang }]] = await pool.execute(`
            SELECT COUNT(*) AS sapHetHang FROM SanPham WHERE soluongtonkho <= 5 AND trangthai = 1
        `);

        const [[{ khachHang }]] = await pool.execute(`
            SELECT COUNT(*) AS khachHang FROM NguoiDung WHERE role = 'khach'
        `);

        res.json({ doanhThuHomNay, donHangMoi, sapHetHang, khachHang });
    } catch (err) {
        console.error('Lỗi GET /admin/stats:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Doanh thu theo thời gian ──────────────────────────────────────────────────
router.get('/revenue', async (req, res) => {
    const { type = 'month' } = req.query;
    try {
        let query;
        if (type === 'day') {
            query = `
                SELECT DATE_FORMAT(ngaydat, '%H:00') AS label,
                       COALESCE(SUM(tongtien), 0) AS revenue
                FROM DonHang
                WHERE DATE(ngaydat) = CURDATE()
                  AND trangthaidonhang NOT IN ('Đã hủy')
                GROUP BY HOUR(ngaydat) ORDER BY HOUR(ngaydat)`;
        } else if (type === 'week') {
            query = `
                SELECT DATE_FORMAT(ngaydat, '%d/%m') AS label,
                       COALESCE(SUM(tongtien), 0) AS revenue
                FROM DonHang
                WHERE ngaydat >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
                  AND trangthaidonhang NOT IN ('Đã hủy')
                GROUP BY DATE(ngaydat) ORDER BY DATE(ngaydat)`;
        } else if (type === 'year') {
            query = `
                SELECT DATE_FORMAT(ngaydat, '%m/%Y') AS label,
                       COALESCE(SUM(tongtien), 0) AS revenue
                FROM DonHang
                WHERE YEAR(ngaydat) = YEAR(CURDATE())
                  AND trangthaidonhang NOT IN ('Đã hủy')
                GROUP BY MONTH(ngaydat) ORDER BY MONTH(ngaydat)`;
        } else {
            // month — lấy tất cả ngày trong tháng hiện tại có đơn
            query = `
                SELECT DATE_FORMAT(ngaydat, '%d/%m') AS label,
                       COALESCE(SUM(tongtien), 0) AS revenue
                FROM DonHang
                WHERE MONTH(ngaydat) = MONTH(CURDATE())
                  AND YEAR(ngaydat) = YEAR(CURDATE())
                  AND trangthaidonhang NOT IN ('Đã hủy')
                GROUP BY DATE(ngaydat) ORDER BY DATE(ngaydat)`;
        }
        const [rows] = await pool.execute(query);
        res.json(rows);
    } catch (err) {
        console.error('Lỗi GET /admin/revenue:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Top sản phẩm bán chạy ─────────────────────────────────────────────────────
router.get('/top-products', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT sp.tensp AS name, SUM(ct.soluongmua) AS sold
            FROM ChiTietDonHang ct
            JOIN SanPham sp ON ct.sanpham_id = sp.id
            JOIN DonHang dh ON ct.donhang_id = dh.id
            WHERE dh.trangthaidonhang != 'Đã hủy'
            GROUP BY sp.id ORDER BY sold DESC LIMIT 5
        `);
        res.json(rows);
    } catch (err) {
        console.error('Lỗi GET /admin/top-products:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Quản lý sản phẩm ─────────────────────────────────────────────────────────
router.get('/products', async (req, res) => {
    try {
        const { search = '', category = '', stock = '' } = req.query;
        let query = `
            SELECT sp.id, sp.tensp AS name, dm.tendanhmuc AS category, dm.slug,
                   th.tenthuonghieu AS brand, sp.giaban AS price, sp.giagoc AS oldPrice,
                   sp.soluongtonkho AS stock, sp.hinhanh AS img, sp.mota AS \`desc\`,
                   sp.noibat AS featured, sp.trangthai AS status
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.danhmuc_id = dm.id
            LEFT JOIN ThuongHieu th ON sp.thuonghieu_id = th.id
            WHERE 1=1
        `;
        const params = [];
        if (search) { query += ' AND sp.tensp LIKE ?'; params.push(`%${search}%`); }
        if (category) { query += ' AND dm.slug = ?'; params.push(category); }
        if (stock === 'low') { query += ' AND sp.soluongtonkho <= 5'; }
        if (stock === 'out') { query += ' AND sp.soluongtonkho = 0'; }
        query += ' ORDER BY sp.id DESC';
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) {
        console.error('Lỗi GET /admin/products:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// Thêm sản phẩm
router.post('/products', async (req, res) => {
    const { name, category, brand, price, oldPrice, stock, img, desc, featured, status } = req.body;
    if (!name || !category || !price)
        return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    try {
        // Lấy hoặc tạo danh mục
        const [dmRows] = await pool.execute('SELECT id FROM DanhMuc WHERE slug = ?', [category]);
        if (!dmRows.length) return res.status(400).json({ error: 'Danh mục không hợp lệ' });
        const danhmuc_id = dmRows[0].id;

        // Lấy hoặc tạo thương hiệu
        let thuonghieu_id = null;
        if (brand) {
            const [thRows] = await pool.execute('SELECT id FROM ThuongHieu WHERE tenthuonghieu = ?', [brand]);
            if (thRows.length) {
                thuonghieu_id = thRows[0].id;
            } else {
                const [ins] = await pool.execute('INSERT INTO ThuongHieu (tenthuonghieu) VALUES (?)', [brand]);
                thuonghieu_id = ins.insertId;
            }
        }

        const [result] = await pool.execute(`
            INSERT INTO SanPham (tensp, danhmuc_id, thuonghieu_id, giaban, giagoc, soluongtonkho, hinhanh, mota, noibat, trangthai)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [name, danhmuc_id, thuonghieu_id, price, oldPrice || null, stock || 0, img || '', desc || '', featured ? 1 : 0, status !== false ? 1 : 0]);

        res.status(201).json({ success: true, id: result.insertId });
    } catch (err) {
        console.error('Lỗi POST /admin/products:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// Sửa sản phẩm
router.put('/products/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, category, brand, price, oldPrice, stock, img, desc, featured, status } = req.body;
    try {
        const [dmRows] = await pool.execute('SELECT id FROM DanhMuc WHERE slug = ?', [category]);
        if (!dmRows.length) return res.status(400).json({ error: 'Danh mục không hợp lệ' });
        const danhmuc_id = dmRows[0].id;

        let thuonghieu_id = null;
        if (brand) {
            const [thRows] = await pool.execute('SELECT id FROM ThuongHieu WHERE tenthuonghieu = ?', [brand]);
            if (thRows.length) {
                thuonghieu_id = thRows[0].id;
            } else {
                const [ins] = await pool.execute('INSERT INTO ThuongHieu (tenthuonghieu) VALUES (?)', [brand]);
                thuonghieu_id = ins.insertId;
            }
        }

        await pool.execute(`
            UPDATE SanPham SET tensp=?, danhmuc_id=?, thuonghieu_id=?, giaban=?, giagoc=?,
            soluongtonkho=?, hinhanh=?, mota=?, noibat=?, trangthai=? WHERE id=?
        `, [name, danhmuc_id, thuonghieu_id, price, oldPrice || null, stock || 0, img || '', desc || '', featured ? 1 : 0, status !== false ? 1 : 0, id]);

        res.json({ success: true });
    } catch (err) {
        console.error('Lỗi PUT /admin/products/:id:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// Xóa sản phẩm
router.delete('/products/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await pool.execute('DELETE FROM SanPham WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (err) {
        console.error('Lỗi DELETE /admin/products/:id:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Quản lý đơn hàng ─────────────────────────────────────────────────────────
router.get('/orders', async (req, res) => {
    try {
        const { status = '' } = req.query;
        let query = `
            SELECT id, madon AS code, tennguoinhan AS name, sodienthoai AS phone,
                   diachi AS address, phuongthucthanhtoan AS payment,
                   trangthaidonhang AS status, ngaydat AS date, tongtien AS total
            FROM DonHang WHERE 1=1
        `;
        const params = [];
        if (status) { query += ' AND trangthaidonhang = ?'; params.push(status); }
        query += ' ORDER BY ngaydat DESC';
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) {
        console.error('Lỗi GET /admin/orders:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// Cập nhật trạng thái đơn hàng + tự trừ tồn kho khi "Đã xác nhận"
router.put('/orders/:id/status', async (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const validStatuses = ['Chờ xác nhận', 'Đã xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];
    if (!validStatuses.includes(status))
        return res.status(400).json({ error: 'Trạng thái không hợp lệ' });

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Lấy trạng thái hiện tại
        const [[order]] = await conn.execute(
            'SELECT trangthaidonhang AS currentStatus FROM DonHang WHERE id = ?', [id]
        );
        if (!order) { await conn.rollback(); conn.release(); return res.status(404).json({ error: 'Không tìm thấy đơn hàng' }); }

        const oldStatus = order.currentStatus;

        // Trừ tồn kho khi chuyển sang "Đã xác nhận" (chỉ 1 lần)
        if (status === 'Đã xác nhận' && oldStatus !== 'Đã xác nhận') {
            const [items] = await conn.execute(
                'SELECT sanpham_id, soluongmua FROM ChiTietDonHang WHERE donhang_id = ?', [id]
            );
            for (const item of items) {
                await conn.execute(
                    'UPDATE SanPham SET soluongtonkho = GREATEST(0, soluongtonkho - ?) WHERE id = ?',
                    [item.soluongmua, item.sanpham_id]
                );
            }
        }

        // Hoàn trả tồn kho khi chuyển sang "Đã hủy" từ trạng thái đã trừ
        if (status === 'Đã hủy' && ['Đã xác nhận', 'Đang giao', 'Hoàn thành'].includes(oldStatus)) {
            const [items] = await conn.execute(
                'SELECT sanpham_id, soluongmua FROM ChiTietDonHang WHERE donhang_id = ?', [id]
            );
            for (const item of items) {
                await conn.execute(
                    'UPDATE SanPham SET soluongtonkho = soluongtonkho + ? WHERE id = ?',
                    [item.soluongmua, item.sanpham_id]
                );
            }
        }

        await conn.execute('UPDATE DonHang SET trangthaidonhang = ? WHERE id = ?', [status, id]);
        await conn.commit();
        res.json({ success: true });
    } catch (err) {
        await conn.rollback();
        console.error('Lỗi PUT /admin/orders/:id/status:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    } finally {
        conn.release();
    }
});

// Chi tiết đơn hàng
router.get('/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const [orders] = await pool.execute(`
            SELECT id, madon AS code, tennguoinhan AS name, sodienthoai AS phone,
                   diachi AS address, ghichu AS note, phuongthucthanhtoan AS payment,
                   trangthaidonhang AS status, ngaydat AS date, tongtien AS total
            FROM DonHang WHERE id = ?
        `, [id]);
        if (!orders.length) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });

        const [items] = await pool.execute(`
            SELECT sp.tensp AS name, sp.hinhanh AS img, ct.soluongmua AS qty, ct.giamua AS price
            FROM ChiTietDonHang ct JOIN SanPham sp ON ct.sanpham_id = sp.id
            WHERE ct.donhang_id = ?
        `, [id]);

        res.json({ ...orders[0], items });
    } catch (err) {
        console.error('Lỗi GET /admin/orders/:id:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Danh sách khách hàng ──────────────────────────────────────────────────────
router.get('/customers', async (req, res) => {
    try {
        // Khách có tài khoản — lấy thông tin từ NguoiDung + đếm đơn theo SĐT hoặc email
        const [withAccount] = await pool.execute(`
            SELECT
                nd.id,
                nd.email       AS username,
                nd.hoten       AS name,
                nd.sodienthoai AS phone,
                nd.ngaytao     AS createdAt,
                COUNT(dh.id)                  AS orderCount,
                COALESCE(SUM(dh.tongtien), 0) AS totalSpent
            FROM NguoiDung nd
            LEFT JOIN DonHang dh ON (
                (nd.sodienthoai IS NOT NULL AND nd.sodienthoai != '' AND dh.sodienthoai = nd.sodienthoai)
            ) AND dh.trangthaidonhang != 'Đã hủy'
            WHERE nd.role = 'khach'
            GROUP BY nd.id
            ORDER BY nd.ngaytao DESC
        `);

        // Khách vãng lai — đặt hàng mà SĐT không khớp bất kỳ NguoiDung nào
        const [guests] = await pool.execute(`
            SELECT
                dh.sodienthoai  AS phone,
                MAX(dh.tennguoinhan) AS name,
                COUNT(dh.id)    AS orderCount,
                COALESCE(SUM(dh.tongtien), 0) AS totalSpent
            FROM DonHang dh
            WHERE dh.trangthaidonhang != 'Đã hủy'
              AND (
                dh.sodienthoai IS NULL
                OR dh.sodienthoai = ''
                OR dh.sodienthoai NOT IN (
                    SELECT sodienthoai FROM NguoiDung
                    WHERE sodienthoai IS NOT NULL AND sodienthoai != ''
                )
              )
            GROUP BY dh.sodienthoai
            ORDER BY totalSpent DESC
        `);

        const result = [
            ...withAccount.map(c => ({
                username:   c.username,
                name:       c.name || '—',
                phone:      c.phone || '—',
                createdAt:  c.createdAt,
                orderCount: Number(c.orderCount),
                totalSpent: Number(c.totalSpent),
                hasAccount: true,
            })),
            ...guests.map(c => ({
                username:   null,
                name:       c.name || '—',
                phone:      c.phone || '—',
                createdAt:  null,
                orderCount: Number(c.orderCount),
                totalSpent: Number(c.totalSpent),
                hasAccount: false,
            })),
        ];

        res.json(result);
    } catch (err) {
        console.error('Lỗi GET /admin/customers:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

module.exports = router;
