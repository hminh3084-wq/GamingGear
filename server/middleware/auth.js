const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'luisgaf_secret_key_2026';

/**
 * Xác thực JWT token
 */
function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) return res.status(401).json({ error: 'Chưa đăng nhập' });

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn' });
    }
}

/**
 * Kiểm tra role admin
 */
function adminMiddleware(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Không có quyền truy cập' });
    }
    next();
}

module.exports = { authMiddleware, adminMiddleware };
