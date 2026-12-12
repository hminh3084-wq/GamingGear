const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { buildChatRequest } = require('../chat-prompt');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';
router.post('/', async (req, res) => {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: 'Thiếu tin nhắn' });

    try {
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
                    maxOutputTokens: 30000,
                }
            })
        });

        const data = await response.json();
        const reply = logGeminiDiagnostics(response, data);

        if (!response.ok) {
            console.error('Gemini API request failed:', data.error?.message || 'Unknown error');
            return res.status(500).json({ error: data.error?.message || 'Lỗi Gemini API' });
        }

        res.json({ reply: reply || 'Xin lỗi, tôi không hiểu câu hỏi. Bạn có thể nói rõ hơn không?' });

    } catch (err) {
        console.error('Lỗi /api/chat:', err.message);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

function logGeminiDiagnostics(response, data) {
    const candidates = Array.isArray(data.candidates) ? data.candidates : [];
    const candidate = candidates[0];
    const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
    const reply = parts.map(part => typeof part.text === 'string' ? part.text : '').join('');

    console.info('[Gemini diagnostics]', JSON.stringify({
        httpStatus: response.status,
        candidateCount: candidates.length,
        finishReason: candidate?.finishReason || (data.promptFeedback?.blockReason ? 'PROMPT_BLOCKED' : 'MISSING'),
        promptBlockReason: data.promptFeedback?.blockReason || null,
        partCount: parts.length,
        replyCharacters: reply.length,
        usage: data.usageMetadata || null,
    }));

    return reply;
}

module.exports = router;
