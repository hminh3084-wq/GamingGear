const express = require('express');
const router  = express.Router();
const pool    = require('../db');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL     = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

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
                   sp.hinhanh AS img
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.danhmuc_id = dm.id
            LEFT JOIN ThuongHieu th ON sp.thuonghieu_id = th.id
            WHERE sp.trangthai = 1 AND sp.soluongtonkho > 0
            ORDER BY sp.danhmuc_id, sp.giaban
        `);

        // Format danh sách sản phẩm gọn để truyền vào prompt
        const productList = products.map(p =>
            `- [${p.category}] ${p.name} | Hãng: ${p.brand} | Giá: ${Number(p.price).toLocaleString('vi-VN')}đ${p.oldPrice ? ` (gốc: ${Number(p.oldPrice).toLocaleString('vi-VN')}đ)` : ''} | Tồn: ${p.stock} | BH: ${p.warranty || 'không có'}`
        ).join('\n');

        const systemPrompt = `Bạn là trợ lý AI tư vấn mua sắm thiết bị gaming của cửa hàng LuisGaf Store.
Nhiệm vụ của bạn:
1. Tư vấn build PC theo ngân sách khách hàng
2. Gợi ý laptop, bàn phím, chuột, màn hình, RAM, VGA, tai nghe, micro, tay cầm phù hợp tầm giá
3. So sánh sản phẩm khi được hỏi
4. Chỉ gợi ý sản phẩm CÓ TRONG DANH SÁCH bên dưới, không được bịa sản phẩm

Quy tắc trả lời:
- Trả lời ngắn gọn, thân thiện bằng tiếng Việt
- Khi gợi ý sản phẩm, luôn kèm giá và highlight tên sản phẩm bằng **in đậm**
- Nếu không có sản phẩm phù hợp ngân sách, thông báo rõ ràng
- Không tư vấn ngoài phạm vi thiết bị điện tử

DANH SÁCH SẢN PHẨM HIỆN CÓ:
${productList}`;

        // Build conversation history cho Gemini
        const contents = [];

        // Thêm system instruction qua first user message nếu history rỗng
        if (history.length === 0) {
            contents.push({
                role: 'user',
                parts: [{ text: `[SYSTEM]: ${systemPrompt}\n\nKhách hàng: ${message}` }]
            });
        } else {
            // Thêm history cũ
            history.forEach(h => {
                contents.push({
                    role: h.role === 'user' ? 'user' : 'model',
                    parts: [{ text: h.role === 'user' ? h.text : h.text }]
                });
            });
            contents.push({ role: 'user', parts: [{ text: message }] });
        }

        const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents,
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
