const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const pool     = require('../db');

const SECRET = process.env.JWT_SECRET || 'luisgaf_secret_key_2026';

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name)
        return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin' });

    if (password.length < 6)
        return res.status(400).json({ error: 'Mật khẩu tối thiểu 6 ký tự' });

    try {
        const [existing] = await pool.execute(
            'SELECT id FROM NguoiDung WHERE email = ?', [email]
        );
        if (existing.length > 0)
            return res.status(400).json({ error: 'Email đã được sử dụng' });

        const hash = await bcrypt.hash(password, 10);
        await pool.execute(
            'INSERT INTO NguoiDung (email, matkhau, hoten, role) VALUES (?, ?, ?, ?)',
            [email, hash, name, 'khach']
        );

        res.status(201).json({ success: true, message: 'Đăng ký thành công' });
    } catch (err) {
        console.error('Lỗi register:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin' });

    try {
        const [rows] = await pool.execute(
            'SELECT * FROM NguoiDung WHERE email = ? OR email = ?', [email, email]
        );
        if (!rows.length)
            return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });

        const user = rows[0];
        const match = await bcrypt.compare(password, user.matkhau);
        if (!match)
            return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });

        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.hoten, role: user.role },
            SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: { id: user.id, email: user.email, name: user.hoten, role: user.role }
        });
    } catch (err) {
        console.error('Lỗi login:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

// GET /api/auth/me — kiểm tra token còn hợp lệ không
router.get('/me', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Chưa đăng nhập' });

    try {
        const SECRET = process.env.JWT_SECRET || 'luisgaf_secret_key_2026';
        const decoded = jwt.verify(token, SECRET);
        res.json({ user: decoded });
    } catch {
        res.status(401).json({ error: 'Token không hợp lệ' });
    }
});

module.exports = router;
