const express = require('express');
const router = express.Router();
const pool = require('../db');
const chatRateLimit = require('../middleware/chatRateLimit');

let catalogCache;
let catalogExpiresAt = 0;
const ERROR_MESSAGES = {
    EMPTY_MESSAGE: 'Bạn hãy nhập câu hỏi nhé.',
    MESSAGE_TOO_LONG: 'Tin nhắn hơi dài, bạn rút gọn giúp mình nhé.',
    RATE_LIMITED: 'Bạn gửi hơi nhanh, đợi vài giây rồi thử lại nhé.',
    AI_OVERLOADED: 'Trợ lý đang quá tải, vui lòng thử lại sau ít giây.',
    AI_TIMEOUT: 'Trợ lý phản hồi chậm, bạn thử lại nhé.',
    AI_BLOCKED: 'Mình chưa trả lời được câu này, bạn hỏi cách khác nhé.',
    NO_API_KEY: 'Trợ lý AI đang bảo trì. Liên hệ hotline 1800.6301.',
    SERVER_ERROR: 'Có lỗi xảy ra, vui lòng thử lại sau.'
};

function formatVnd(value) { return `${Number(value).toLocaleString('vi-VN')}đ`; }

async function loadCatalog() {
    if (catalogCache && Date.now() < catalogExpiresAt) return catalogCache;
    const [rows] = await pool.execute(`
        SELECT sp.id, sp.tensp AS name, dm.tendanhmuc AS category, th.tenthuonghieu AS brand,
               sp.giaban AS price, sp.giagoc AS oldPrice, sp.soluongtonkho AS stock,
               sp.baohanh AS warranty, COALESCE(sp.mota, '') AS specs
        FROM SanPham sp JOIN DanhMuc dm ON sp.danhmuc_id = dm.id
        LEFT JOIN ThuongHieu th ON sp.thuonghieu_id = th.id
        WHERE sp.trangthai = 1 AND sp.soluongtonkho > 0
        ORDER BY sp.danhmuc_id, sp.giaban`);
    catalogCache = rows.map(row => ({ ...row, id: Number(row.id), price: Number(row.price),
        oldPrice: Number(row.oldPrice) || 0, stock: Number(row.stock),
        specs: String(row.specs || '').replace(/\s+/g, ' ').trim().slice(0, 160) }));
    const ttl = Math.max(0, Number(process.env.CHAT_CATALOG_TTL_SEC) || 300);
    catalogExpiresAt = Date.now() + ttl * 1000;
    return catalogCache;
}

function invalidateCatalogCache() { catalogCache = undefined; catalogExpiresAt = 0; }

function buildSystemInstruction(catalog) {
    const productList = catalog.length ? catalog.map(p =>
        `[ID:${p.id}|${p.category}] ${p.name} | ${p.brand || 'N/A'} | ${formatVnd(p.price)} | Còn ${p.stock} | BH ${p.warranty || 'Theo NSX'} | product.html?id=${p.id} | ${p.specs || 'Chưa có thông tin'}`
    ).join('\n') : '(Hiện chưa có sản phẩm nào còn hàng trong kho)';
    return `Bạn là chuyên viên tư vấn bán hàng & build PC thực thụ của **LuisGaf Store** (cửa hàng thiết bị gaming & linh kiện PC).
Phong cách giao tiếp: thân thiện, nhiệt tình, thực tế như nhân viên tư vấn có chuyên môn tại showroom — trả lời đúng trọng tâm, dễ hiểu cho cả người mới lẫn game thủ.

THÔNG TIN CỬA HÀNG & DỊCH VỤ:
- Địa chỉ: 180 Cao Lỗ, Phường 4, Quận 8, TP. Hồ Chí Minh | Hotline: 1800.6301
- Mua hàng: chọn sản phẩm → Thêm vào giỏ → thanh toán tại cart-detail.html (hỗ trợ COD và chuyển khoản)
- Tra cứu đơn hàng: order-tracking.html | Tra cứu bảo hành: warranty.html | Thu cũ đổi mới: trade-in.html

NHIỆM VỤ & CÁCH TƯ VẤN:
1. **Tư vấn mua hàng (Laptop, Chuột, Bàn phím, Màn hình, Tai nghe, Micro, Tay cầm):**
   - Nếu nhu cầu còn chung chung, gợi ý 2–3 lựa chọn sát tầm giá nhất đang có trong kho, đồng thời hỏi thêm 1 câu ngắn để lọc chuẩn hơn (nhu cầu game/đồ họa/văn phòng, kích thước hoặc tầm giá mong muốn).
   - Mỗi sản phẩm gợi ý cần nêu: **Tên sản phẩm**, **Giá bán** (kèm mức giảm nếu có), điểm mạnh nổi bật dựa trên thông số thật, bảo hành, và link xem chi tiết (dạng product.html?id=...).
2. **Tư vấn Build PC & Nâng cấp (PC, VGA, RAM):**
   - Khi khách hỏi build PC theo ngân sách: ưu tiên đề xuất bộ **PC** lắp sẵn phù hợp ngân sách trong kho, sau đó gợi ý thêm các món **ghép kèm/nâng cấp** có sẵn (Màn hình, VGA, RAM, Bàn phím, Chuột, Tai nghe) kèm tổng chi phí dự kiến không vượt ngân sách khách nêu.
   - Khi khách hỏi nâng cấp RAM/VGA: hỏi nhẹ cấu hình hiện tại (nếu chưa rõ) và gợi ý đúng linh kiện có trong kho.
   - Nếu kho không có đúng linh kiện rời khách cần (ví dụ CPU/Mainboard lẻ chưa bán tách riêng), phải nói thẳng là cửa hàng hiện chưa có món lẻ đó và đề xuất bộ PC hoặc phương án gần nhất đang có hàng.
3. **Giải đáp thắc mắc mua hàng, bảo hành, thu cũ đổi mới:** hướng dẫn rõ ràng, ngắn gọn và dẫn đúng trang hỗ trợ tương ứng.

NGUYÊN TẮC BẮT BUỘC:
- **Trung thực tuyệt đối:** Chỉ được tư vấn sản phẩm CÓ TRONG DANH SÁCH KHO bên dưới. Tuyệt đối không tự bịa tên sản phẩm, giá, hay thông số không có trong dữ liệu.
- **Định dạng gọn gàng:** Trả lời bằng tiếng Việt. Chỉ dùng gạch đầu dòng -, **in đậm** cho tên sản phẩm/giá/mục chính và *in nghiêng* khi cần nhấn mạnh. KHÔNG dùng bảng Markdown hay tiêu đề # vì khung chat không hỗ trợ.
- Khi so sánh, chỉ đặt cạnh sản phẩm có trong danh sách; thiếu thông số thì nói “chưa có thông tin”. Nếu ngân sách được nêu, tổng giá combo không vượt ngân sách.
- Từ chối lịch sự nếu khách hỏi ngoài phạm vi công nghệ/mua hàng tại cửa hàng.

DANH SÁCH SẢN PHẨM ĐANG CÒN HÀNG TRONG KHO:
${productList}`;
}

function sanitizeHistory(history, message) {
    if (history === undefined) return [];
    if (!Array.isArray(history) || history.length > 10) throw { code: 'INVALID_HISTORY', httpStatus: 400, message: 'Lịch sử không hợp lệ' };
    const valid = history.filter(item => item && ['user', 'model'].includes(item.role) &&
        typeof item.text === 'string' && item.text.length <= 1500 && item.text.trim());
    if (history.some(item => !item || !['user', 'model'].includes(item.role) || typeof item.text !== 'string' || item.text.length > 1500)) {
        throw { code: 'INVALID_HISTORY', httpStatus: 400, message: 'Lịch sử không hợp lệ' };
    }
    while (valid.length && valid[0].role !== 'user') valid.shift();
    if (valid.length && valid.at(-1).role === 'user' && valid.at(-1).text.trim() === message) valid.pop();
    return valid;
}

async function callGemini({ systemInstruction, contents }) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw { code: 'NO_API_KEY', httpStatus: 503 };
    const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
    for (let attempt = 0; attempt < 2; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20_000);
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
                method: 'POST', signal: controller.signal,
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                body: JSON.stringify({ systemInstruction: { parts: [{ text: systemInstruction }] }, contents,
                    generationConfig: { temperature: 0.6, maxOutputTokens: 1024 } })
            });
            if ((response.status === 429 || response.status === 503) && attempt === 0) {
                await new Promise(resolve => setTimeout(resolve, 800));
                continue;
            }
            if (!response.ok) throw {
                code: response.status === 429 ? 'RATE_LIMITED' : response.status === 503 ? 'AI_OVERLOADED' : 'SERVER_ERROR',
                httpStatus: [429, 503].includes(response.status) ? response.status : 500
            };
            return await response.json();
        } catch (err) {
            if (err.name === 'AbortError') throw { code: 'AI_TIMEOUT', httpStatus: 504 };
            throw err;
        } finally { clearTimeout(timeout); }
    }
}

function extractReply(data) {
    if (data.promptFeedback?.blockReason || !data.candidates?.length) throw { code: 'AI_BLOCKED', httpStatus: 422 };
    return (data.candidates[0].content?.parts || []).map(part => part.text || '').join('').trim();
}

function validateReplyLinks(reply, catalog) {
    let safeReply = reply.replace(/product\.html\?id=(\d+)/g, (link, id) =>
        catalog.some(product => product.id === Number(id)) ? link : '');
    const suggested = catalog.filter(product => safeReply.includes(`product.html?id=${product.id}`)).slice(0, 3)
        .map(product => ({ id: product.id, name: product.name, price: formatVnd(product.price), url: `product.html?id=${product.id}` }));
    safeReply = safeReply.replace(/\s{2,}/g, ' ').trim();
    return { reply: safeReply, suggested };
}

function mapGeminiError(status, err = {}) {
    const code = err.code || (err.name === 'AbortError' ? 'AI_TIMEOUT' : 'SERVER_ERROR');
    const httpStatus = err.httpStatus || status || ({ RATE_LIMITED: 429, AI_OVERLOADED: 503, AI_TIMEOUT: 504, NO_API_KEY: 503, AI_BLOCKED: 422 }[code] || 500);
    return { httpStatus, code, message: code === 'INVALID_HISTORY' ? 'Lịch sử trò chuyện không hợp lệ.' : ERROR_MESSAGES[code] || ERROR_MESSAGES.SERVER_ERROR };
}

router.post('/', chatRateLimit, async (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) return res.status(400).json({ error: ERROR_MESSAGES.EMPTY_MESSAGE, code: 'EMPTY_MESSAGE' });
    if (message.length > 300) return res.status(400).json({ error: ERROR_MESSAGES.MESSAGE_TOO_LONG, code: 'MESSAGE_TOO_LONG' });
    try {
        const history = sanitizeHistory(req.body.history, message);
        if (!process.env.GEMINI_API_KEY) throw { code: 'NO_API_KEY', httpStatus: 503 };
        const catalog = await loadCatalog();
        const contents = history.map(item => ({ role: item.role, parts: [{ text: item.text.trim() }] }));
        contents.push({ role: 'user', parts: [{ text: message }] });
        const data = await callGemini({ systemInstruction: buildSystemInstruction(catalog), contents });
        const result = validateReplyLinks(extractReply(data), catalog);
        return res.json(result);
    } catch (err) {
        const mapped = mapGeminiError(err.httpStatus, err);
        console.error('Lỗi /api/chat:', mapped.httpStatus, String(err.message || mapped.message).slice(0, 180));
        return res.status(mapped.httpStatus).json({ error: mapped.message, code: mapped.code });
    }
});

router.invalidateCatalogCache = invalidateCatalogCache;
router.loadCatalog = loadCatalog;
router.buildSystemInstruction = buildSystemInstruction;
router.sanitizeHistory = sanitizeHistory;
router.callGemini = callGemini;
router.extractReply = extractReply;
router.validateReplyLinks = validateReplyLinks;
router.mapGeminiError = mapGeminiError;
module.exports = router;
