const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { authMiddleware } = require('../middleware/auth');
router.put('/', authMiddleware, async (req, res) => {
    const { name, phone, address, dob, email } = req.body;
    const userId = req.user.id;
    try {
        await pool.execute(`
            UPDATE NguoiDung SET
                hoten        = COALESCE(NULLIF(?, ''), hoten),
                sodienthoai  = COALESCE(NULLIF(?, ''), sodienthoai),
                diachi       = COALESCE(NULLIF(?, ''), diachi),
                ngaysinh     = COALESCE(NULLIF(?, ''), ngaysinh),
                emaillienhe  = COALESCE(NULLIF(?, ''), emaillienhe)
            WHERE id = ?
        `, [name||'', phone||'', address||'', dob||'', email||'', userId]);
        res.json({ success: true });
    } catch (err) {
        try {
            await pool.execute(
                'UPDATE NguoiDung SET hoten = ?, sodienthoai = ? WHERE id = ?',
                [name || '', phone || '', userId]
            );
            res.json({ success: true });
        } catch (err2) {
            console.error('Lỗi PUT /api/profile:', err2.message);
            res.status(500).json({ error: 'Lỗi server' });
        }
    }
});

module.exports = router;
