const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { buildChatRequest } = require('../chat-prompt');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

// POST /api/chat
router.post('/', async (req, res) => {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: 'Thiếu tin nhắn' });

    try {
        // Lấy danh sách sản phẩm từ DB để truyền vào context
        const [products] = await pool.execute(`
            SELECT sp.tensp AS name, dm.tendanhmuc AS category, dm.slug,
                   th.tenthuonghieu AS brand,
                   sp.giaban AS price, sp.giagoc AS oldPrice,
                   sp.soluongtonkho AS stock, sp.baohanh AS warranty,
                   sp.mota AS description
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.danhmuc_id = dm.id
            LEFT JOIN ThuongHieu th ON sp.thuonghieu_id = th.id
            WHERE sp.trangthai = 1 AND sp.soluongtonkho > 0
            ORDER BY sp.danhmuc_id, sp.giaban
        `);

        const prompt = buildChatRequest(message, history, products);

        const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...prompt,
                generationConfig: {
                    temperature:     0.7,
                    maxOutputTokens: 1024,
                }
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Gemini error:', JSON.stringify(data));
            return res.status(500).json({ error: data.error?.message || 'Lỗi Gemini API' });
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Xin lỗi, tôi không hiểu câu hỏi. Bạn có thể nói rõ hơn không?';
        res.json({ reply });

    } catch (err) {
        console.error('Lỗi /api/chat:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

module.exports = router;
