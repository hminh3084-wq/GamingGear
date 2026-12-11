const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const invalidateCatalogCache = require('./chat').invalidateCatalogCache;

router.use(authMiddleware, adminMiddleware);

// Dùng biến thay vì hardcode tiếng Việt trong SQL để tránh lỗi encoding
const S = {
    HUY:          '\u0110\u00e3 h\u1ee7y',
    CHO_XN:       'Ch\u1edd x\u00e1c nh\u1eadn',
    DA_XN:        '\u0110\u00e3 x\u00e1c nh\u1eadn',
    DANG_GIAO:    '\u0110ang giao',
    HOAN_THANH:   'Ho\u00e0n th\u00e0nh',
    KHACH:        'khach',
    COD:          'COD',
};

// ── Thống kê tổng quan ──────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
    try {
        const today = new Date().toISOString().slice(0, 10);
        const [[{ doanhThuHomNay }]] = await pool.execute(
            `SELECT COALESCE(SUM(tongtien),0) AS doanhThuHomNay FROM DonHang
             WHERE DATE(DATE_ADD(ngaydat,INTERVAL 7 HOUR))=DATE(DATE_ADD(NOW(),INTERVAL 7 HOUR))
             AND trangthaidonhang!=?`,
            [S.HUY]
        );
        const [[{ donHangMoi }]] = await pool.execute(
            'SELECT COUNT(*) AS donHangMoi FROM DonHang WHERE trangthaidonhang=?',
            [S.CHO_XN]
        );
        const [[{ sapHetHang }]] = await pool.execute(
            'SELECT COUNT(*) AS sapHetHang FROM SanPham WHERE soluongtonkho<=5 AND trangthai=1'
        );
        const [[{ khachHang }]] = await pool.execute(
            'SELECT COUNT(*) AS khachHang FROM NguoiDung WHERE role=?',
            [S.KHACH]
        );
        res.json({ doanhThuHomNay, donHangMoi, sapHetHang, khachHang });
    } catch (err) {
        console.error('Lỗi /admin/stats:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Doanh thu theo thời gian ───────────────────────────────────────────────
router.get('/revenue', async (req, res) => {
    const { type = 'month' } = req.query;
    try {
        let query;
        if (type === 'day') {
            query = `
                SELECT CONCAT(LPAD(h,2,'0'),':00') AS label, revenue FROM (
                    SELECT HOUR(DATE_ADD(ngaydat,INTERVAL 7 HOUR)) AS h,
                           SUM(tongtien) AS revenue
                    FROM DonHang
                    WHERE DATE(DATE_ADD(ngaydat,INTERVAL 7 HOUR))=DATE(DATE_ADD(NOW(),INTERVAL 7 HOUR))
                      AND trangthaidonhang!=?
                    GROUP BY HOUR(DATE_ADD(ngaydat,INTERVAL 7 HOUR))
                ) t ORDER BY h`;
        } else if (type === 'week') {
            query = `
                SELECT DATE_FORMAT(d,'%d/%m') AS label, revenue FROM (
                    SELECT DATE(DATE_ADD(ngaydat,INTERVAL 7 HOUR)) AS d,
                           SUM(tongtien) AS revenue
                    FROM DonHang
                    WHERE DATE_ADD(ngaydat,INTERVAL 7 HOUR)>=DATE_SUB(DATE_ADD(NOW(),INTERVAL 7 HOUR),INTERVAL 7 DAY)
                      AND trangthaidonhang!=?
                    GROUP BY DATE(DATE_ADD(ngaydat,INTERVAL 7 HOUR))
                ) t ORDER BY d`;
        } else if (type === 'year') {
            query = `
                SELECT DATE_FORMAT(STR_TO_DATE(CONCAT('01/',m,'/',y),'%d/%m/%Y'),'%m/%Y') AS label, revenue FROM (
                    SELECT MONTH(DATE_ADD(ngaydat,INTERVAL 7 HOUR)) AS m,
                           YEAR(DATE_ADD(ngaydat,INTERVAL 7 HOUR)) AS y,
                           SUM(tongtien) AS revenue
                    FROM DonHang
                    WHERE YEAR(DATE_ADD(ngaydat,INTERVAL 7 HOUR))=YEAR(DATE_ADD(NOW(),INTERVAL 7 HOUR))
                      AND trangthaidonhang!=?
                    GROUP BY YEAR(DATE_ADD(ngaydat,INTERVAL 7 HOUR)), MONTH(DATE_ADD(ngaydat,INTERVAL 7 HOUR))
                ) t ORDER BY y, m`;
        } else {
            query = `
                SELECT DATE_FORMAT(d,'%d/%m') AS label, revenue FROM (
                    SELECT DATE(DATE_ADD(ngaydat,INTERVAL 7 HOUR)) AS d,
                           SUM(tongtien) AS revenue
                    FROM DonHang
                    WHERE MONTH(DATE_ADD(ngaydat,INTERVAL 7 HOUR))=MONTH(DATE_ADD(NOW(),INTERVAL 7 HOUR))
                      AND YEAR(DATE_ADD(ngaydat,INTERVAL 7 HOUR))=YEAR(DATE_ADD(NOW(),INTERVAL 7 HOUR))
                      AND trangthaidonhang!=?
                    GROUP BY DATE(DATE_ADD(ngaydat,INTERVAL 7 HOUR))
                ) t ORDER BY d`;
        }
        const [rows] = await pool.execute(query, [S.HUY]);
        res.json(rows.map(r => ({ label: r.label, revenue: Number(r.revenue) })));
    } catch (err) {
        console.error('Lỗi /admin/revenue:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ── Top sản phẩm bán chạy ─────────────────────────────────────────────────
router.get('/top-products', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT sp.tensp AS name, SUM(ct.soluongmua) AS sold
             FROM ChiTietDonHang ct
             JOIN SanPham sp ON ct.sanpham_id=sp.id
             JOIN DonHang dh ON ct.donhang_id=dh.id
             WHERE dh.trangthaidonhang!=?
             GROUP BY sp.id ORDER BY sold DESC LIMIT 5`,
            [S.HUY]
        );
        res.json(rows);
    } catch (err) {
        console.error('Lỗi /admin/top-products:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Quản lý sản phẩm ──────────────────────────────────────────────────────
router.get('/products', async (req, res) => {
    try {
        const { search = '', category = '', stock = '' } = req.query;
        let query = `
            SELECT sp.id, sp.tensp AS name, dm.tendanhmuc AS category, dm.slug,
                   th.tenthuonghieu AS brand, sp.giaban AS price, sp.giagoc AS oldPrice,
                   sp.soluongtonkho AS stock, sp.hinhanh AS img, sp.mota AS \`desc\`,
                   sp.noibat AS featured, sp.trangthai AS status,
                   sp.baohanh AS warranty
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.danhmuc_id=dm.id
            LEFT JOIN ThuongHieu th ON sp.thuonghieu_id=th.id
            WHERE 1=1`;
        const params = [];
        if (search)   { query += ' AND sp.tensp LIKE ?'; params.push(`%${search}%`); }
        if (category) { query += ' AND dm.slug=?';       params.push(category); }
        if (stock === 'low') query += ' AND sp.soluongtonkho<=5';
        if (stock === 'out') query += ' AND sp.soluongtonkho=0';
        query += ' ORDER BY sp.id DESC';
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) {
        console.error('Lỗi GET /admin/products:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

router.post('/products', async (req, res) => {
    const { name, category, brand, price, oldPrice, stock, img, desc, featured, status, warranty } = req.body;
    if (!name || !category || !price) return res.status(400).json({ error: 'Thiếu thông tin' });
    try {
        const [dmRows] = await pool.execute('SELECT id FROM DanhMuc WHERE slug=?', [category]);
        if (!dmRows.length) return res.status(400).json({ error: 'Danh mục không hợp lệ' });
        const danhmuc_id = dmRows[0].id;
        let thuonghieu_id = null;
        if (brand) {
            const [thRows] = await pool.execute('SELECT id FROM ThuongHieu WHERE tenthuonghieu=?', [brand]);
            if (thRows.length) { thuonghieu_id = thRows[0].id; }
            else { const [ins] = await pool.execute('INSERT INTO ThuongHieu (tenthuonghieu) VALUES (?)', [brand]); thuonghieu_id = ins.insertId; }
        }
        const [result] = await pool.execute(
            'INSERT INTO SanPham (tensp,danhmuc_id,thuonghieu_id,giaban,giagoc,soluongtonkho,hinhanh,mota,noibat,trangthai,baohanh) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
            [name, danhmuc_id, thuonghieu_id, price, oldPrice||null, stock||0, img||'', desc||'', featured?1:0, status!==false?1:0, warranty||null]
        );
        invalidateCatalogCache();
        res.status(201).json({ success: true, id: result.insertId });
    } catch (err) {
        console.error('Lỗi POST /admin/products:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

router.put('/products/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, category, brand, price, oldPrice, stock, img, desc, featured, status, warranty } = req.body;
    try {
        const [dmRows] = await pool.execute('SELECT id FROM DanhMuc WHERE slug=?', [category]);
        if (!dmRows.length) return res.status(400).json({ error: 'Danh mục không hợp lệ' });
        const danhmuc_id = dmRows[0].id;
        let thuonghieu_id = null;
        if (brand) {
            const [thRows] = await pool.execute('SELECT id FROM ThuongHieu WHERE tenthuonghieu=?', [brand]);
            if (thRows.length) { thuonghieu_id = thRows[0].id; }
            else { const [ins] = await pool.execute('INSERT INTO ThuongHieu (tenthuonghieu) VALUES (?)', [brand]); thuonghieu_id = ins.insertId; }
        }
        await pool.execute(
            'UPDATE SanPham SET tensp=?,danhmuc_id=?,thuonghieu_id=?,giaban=?,giagoc=?,soluongtonkho=?,hinhanh=?,mota=?,noibat=?,trangthai=?,baohanh=? WHERE id=?',
            [name, danhmuc_id, thuonghieu_id, price, oldPrice||null, stock||0, img||'', desc||'', featured?1:0, status!==false?1:0, warranty||null, id]
        );
        invalidateCatalogCache();
        res.json({ success: true });
    } catch (err) {
        console.error('Lỗi PUT /admin/products/:id:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

router.delete('/products/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await pool.execute('DELETE FROM SanPham WHERE id=?', [id]);
        invalidateCatalogCache();
        res.json({ success: true });
    } catch (err) {
        console.error('Lỗi DELETE /admin/products/:id:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Quản lý đơn hàng ──────────────────────────────────────────────────────
router.get('/orders', async (req, res) => {
    try {
        const { status = '' } = req.query;
        let query = `SELECT id, madon AS code, tennguoinhan AS name, sodienthoai AS phone,
                     diachi AS address, phuongthucthanhtoan AS payment,
                     trangthaidonhang AS status, ngaydat AS date, tongtien AS total
                     FROM DonHang WHERE 1=1`;
        const params = [];
        if (status) { query += ' AND trangthaidonhang=?'; params.push(status); }
        query += ' ORDER BY ngaydat DESC';
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) {
        console.error('Lỗi GET /admin/orders:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

router.put('/orders/:id/status', async (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const valid = [S.CHO_XN, S.DA_XN, S.DANG_GIAO, S.HOAN_THANH, S.HUY];
    if (!valid.includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ' });

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [[order]] = await conn.execute('SELECT trangthaidonhang AS cur FROM DonHang WHERE id=?', [id]);
        if (!order) { await conn.rollback(); conn.release(); return res.status(404).json({ error: 'Không tìm thấy' }); }
        const old = order.cur;

        if (status === S.DA_XN && old !== S.DA_XN) {
            const [items] = await conn.execute('SELECT sanpham_id, soluongmua FROM ChiTietDonHang WHERE donhang_id=?', [id]);
            for (const item of items) {
                await conn.execute('UPDATE SanPham SET soluongtonkho=GREATEST(0,soluongtonkho-?) WHERE id=?', [item.soluongmua, item.sanpham_id]);
            }
        }
        if (status === S.HUY && [S.DA_XN, S.DANG_GIAO, S.HOAN_THANH].includes(old)) {
            const [items] = await conn.execute('SELECT sanpham_id, soluongmua FROM ChiTietDonHang WHERE donhang_id=?', [id]);
            for (const item of items) {
                await conn.execute('UPDATE SanPham SET soluongtonkho=soluongtonkho+? WHERE id=?', [item.soluongmua, item.sanpham_id]);
            }
        }

        await conn.execute('UPDATE DonHang SET trangthaidonhang=? WHERE id=?', [status, id]);
        await conn.commit();
        if (status === S.DA_XN || status === S.HUY) invalidateCatalogCache();
        res.json({ success: true });
    } catch (err) {
        await conn.rollback();
        console.error('Lỗi PUT /admin/orders/:id/status:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    } finally {
        conn.release();
    }
});

router.get('/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const [orders] = await pool.execute(
            `SELECT id, madon AS code, tennguoinhan AS name, sodienthoai AS phone,
             diachi AS address, ghichu AS note, phuongthucthanhtoan AS payment,
             trangthaidonhang AS status, ngaydat AS date, tongtien AS total
             FROM DonHang WHERE id=?`, [id]
        );
        if (!orders.length) return res.status(404).json({ error: 'Không tìm thấy' });
        const [items] = await pool.execute(
            `SELECT sp.tensp AS name, sp.hinhanh AS img, ct.soluongmua AS qty, ct.giamua AS price
             FROM ChiTietDonHang ct JOIN SanPham sp ON ct.sanpham_id=sp.id WHERE ct.donhang_id=?`, [id]
        );
        res.json({ ...orders[0], items });
    } catch (err) {
        console.error('Lỗi GET /admin/orders/:id:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// ── Khách hàng ────────────────────────────────────────────────────────────
router.get('/customers', async (req, res) => {
    try {
        const [withAccount] = await pool.execute(
            `SELECT nd.id, nd.email AS username, nd.hoten AS name, nd.sodienthoai AS phone,
             nd.ngaytao AS createdAt,
             COUNT(dh.id) AS orderCount, COALESCE(SUM(dh.tongtien),0) AS totalSpent
             FROM NguoiDung nd
             LEFT JOIN DonHang dh ON nd.sodienthoai IS NOT NULL AND nd.sodienthoai!='' AND dh.sodienthoai=nd.sodienthoai AND dh.trangthaidonhang!=?
             WHERE nd.role=?
             GROUP BY nd.id ORDER BY nd.ngaytao DESC`,
            [S.HUY, S.KHACH]
        );

        const [guests] = await pool.execute(
            `SELECT dh.sodienthoai AS phone, MAX(dh.tennguoinhan) AS name,
             COUNT(dh.id) AS orderCount, COALESCE(SUM(dh.tongtien),0) AS totalSpent
             FROM DonHang dh
             WHERE dh.trangthaidonhang!=?
               AND (dh.sodienthoai IS NULL OR dh.sodienthoai=''
                 OR dh.sodienthoai NOT IN (SELECT COALESCE(sodienthoai,'') FROM NguoiDung WHERE sodienthoai IS NOT NULL AND sodienthoai!=''))
             GROUP BY dh.sodienthoai ORDER BY totalSpent DESC`,
            [S.HUY]
        );

        res.json([
            ...withAccount.map(c => ({ username: c.username, name: c.name||'—', phone: c.phone||'—', createdAt: c.createdAt, orderCount: Number(c.orderCount), totalSpent: Number(c.totalSpent), hasAccount: true })),
            ...guests.map(c => ({ username: null, name: c.name||'—', phone: c.phone||'—', createdAt: null, orderCount: Number(c.orderCount), totalSpent: Number(c.totalSpent), hasAccount: false })),
        ]);
    } catch (err) {
        console.error('Lỗi GET /admin/customers:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

module.exports = router;
