function buildChatRequest(message, history, products) {
    const productList = products.map(product =>
        `- [${product.category}] ${product.name} | Hãng: ${product.brand || 'không rõ'} | Giá: ${Number(product.price).toLocaleString('vi-VN')}đ | Tồn: ${product.stock} | Bảo hành: ${product.warranty || 'không rõ'} | Mô tả: ${product.description || 'không có'}`
    ).join('\n');

    const systemPrompt = `Bạn là trợ lý tư vấn mua sắm của LuisGaf Store. Hãy trả lời bằng tiếng Việt, ngắn gọn và tập trung đúng nhu cầu mới nhất của khách.

Quy tắc bắt buộc:
- Chỉ giới thiệu sản phẩm có trong danh sách dưới đây; tên, giá, tồn kho và đặc điểm phải khớp dữ liệu. Không tự tạo sản phẩm hay thông số.
- Chọn đúng danh mục và các điều kiện khách nêu (ngân sách, tính năng, số lượng). Nếu hỏi nhiều món, kiểm tra tổng giá không vượt ngân sách.
- Nêu tối đa 3 lựa chọn phù hợp, mỗi lựa chọn có đúng tên sản phẩm và giá.
- Nếu không có món phù hợp hoặc không đủ dữ liệu để xác nhận, nói rõ điều đó. Có thể nêu lựa chọn gần nhất trong danh sách kèm giá và giải thích vì sao chưa khớp.
- Nếu khách hỏi build PC nhưng dữ liệu chỉ có PC nguyên bộ, chỉ gợi ý các PC nguyên bộ có trong danh sách; không tự ghép linh kiện.
- Không lặp lại lời tư vấn chung chung khi có sản phẩm phù hợp trong danh sách.

DANH SÁCH SẢN PHẨM ĐANG CÒN HÀNG:
${productList}`;

    const priorHistory = Array.isArray(history) ? history.slice() : [];
    const lastMessage = priorHistory[priorHistory.length - 1];
    if (lastMessage?.role === 'user' && lastMessage.text === message) priorHistory.pop();

    return {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [
            ...priorHistory.map(item => ({
                role: item.role === 'user' ? 'user' : 'model',
                parts: [{ text: item.text }],
            })),
            { role: 'user', parts: [{ text: message }] },
        ],
    };
}

module.exports = { buildChatRequest };
