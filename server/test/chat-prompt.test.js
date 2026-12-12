const test = require('node:test');
const assert = require('node:assert/strict');
const { buildChatRequest } = require('../chat-prompt');

const product = {
    name: 'Bàn phím AULA S100 PRO',
    category: 'Bàn phím',
    brand: 'AULA',
    price: 790000,
    stock: 25,
    warranty: '12 tháng',
    description: 'Bàn phím cơ nhỏ gọn',
};

test('always gives Gemini the catalog and strict product-grounding rules', () => {
    const request = buildChatRequest('Bàn phím dưới 1 triệu', [], [product]);

    assert.match(request.systemInstruction.parts[0].text, /Bàn phím AULA S100 PRO/);
    assert.match(request.systemInstruction.parts[0].text, /790\.000đ/);
    assert.match(request.systemInstruction.parts[0].text, /không tự tạo/i);
    assert.deepEqual(request.contents, [
        { role: 'user', parts: [{ text: 'Bàn phím dưới 1 triệu' }] },
    ]);
});

test('does not repeat the current question when it is already at the end of history', () => {
    const request = buildChatRequest('Bàn phím dưới 1 triệu', [
        { role: 'user', text: 'Tôi cần bàn phím' },
        { role: 'model', text: 'Bạn có ngân sách bao nhiêu?' },
        { role: 'user', text: 'Bàn phím dưới 1 triệu' },
    ], [product]);

    assert.deepEqual(request.contents.map(item => item.parts[0].text), [
        'Tôi cần bàn phím',
        'Bạn có ngân sách bao nhiêu?',
        'Bàn phím dưới 1 triệu',
    ]);
});
