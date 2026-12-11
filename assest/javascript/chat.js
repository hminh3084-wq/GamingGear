/** Chat widget for LuisGaf Store. */
(() => {
    const API = window.location.protocol === 'file:'
        ? 'https://dominhhuy-dh52300654.up.railway.app/api/chat' : '/api/chat';
    const STORAGE_KEY = 'luisgaf_chat_v1';
    const GREETING = 'Xin chào! 👋 Tôi là trợ lý AI của **LuisGaf Store**.\n\nTôi có thể giúp bạn:\n- 🖥️ **Build PC** theo ngân sách\n- 💻 **Chọn laptop** phù hợp\n- ⌨️ **Tư vấn phụ kiện** gaming\n- 💾 **So sánh** các sản phẩm\n\nBạn cần tư vấn gì?';
    const widget = document.createElement('div');
    widget.className = 'chat-widget';
    widget.innerHTML = `
        <div class="chat-window" id="chat-window">
            <div class="chat-header">
                <div class="chat-header__avatar">🤖</div>
                <div class="chat-header__info"><div class="chat-header__name">LuisGaf AI</div><div class="chat-header__status">Trợ lý tư vấn gaming</div></div>
                <button class="chat-reset" id="chat-reset" type="button">🗑 Cuộc trò chuyện mới</button>
                <button class="chat-close" id="chat-close" type="button" aria-label="Đóng trò chuyện">&times;</button>
            </div>
            <div class="chat-messages" id="chat-messages" aria-live="polite"></div>
            <div class="chat-quick" id="chat-quick">
                <button class="chat-quick__btn" data-msg="Build PC gaming tầm 15 triệu">🖥️ PC 15tr</button>
                <button class="chat-quick__btn" data-msg="Laptop dưới 20 triệu cho sinh viên">💻 Laptop 20tr</button>
                <button class="chat-quick__btn" data-msg="Bàn phím + chuột dưới 1 triệu">⌨️ Phụ kiện 1tr</button>
                <button class="chat-quick__btn" data-msg="RAM và VGA nâng cấp PC tầm 5 triệu">💾 Nâng cấp 5tr</button>
                <button class="chat-quick__btn" data-msg="So sánh 2 con chuột gaming dưới 1 triệu">🖱️ So sánh chuột</button>
                <button class="chat-quick__btn" data-msg="Tai nghe + micro stream tầm 3 triệu">🎙️ Stream 3tr</button>
            </div>
            <div class="chat-input-wrap">
                <input type="text" class="chat-input" id="chat-input" placeholder="Nhập câu hỏi của bạn..." maxlength="300">
                <button class="chat-send" id="chat-send" type="button" aria-label="Gửi tin nhắn"><i class="fa-solid fa-paper-plane"></i></button>
            </div>
        </div>
        <button class="chat-toggle" id="chat-toggle" title="Tư vấn AI" aria-label="Mở trò chuyện với LuisGaf AI"><i class="fa-solid fa-robot"></i><span class="chat-badge">AI</span></button>`;
    document.body.appendChild(widget);

    const chatWindow = widget.querySelector('#chat-window');
    const chatMessages = widget.querySelector('#chat-messages');
    const chatInput = widget.querySelector('#chat-input');
    const chatSend = widget.querySelector('#chat-send');
    const chatToggle = widget.querySelector('#chat-toggle');
    const chatQuick = widget.querySelector('#chat-quick');
    let history = [];
    let quickUsed = false;
    let isOpen = false;
    let isTyping = false;

    function loadSession() {
        try {
            const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
            if (!saved || !Array.isArray(saved.history)) return;
            history = saved.history.filter(item => item && ['user', 'model'].includes(item.role) && typeof item.text === 'string').slice(-20);
            quickUsed = Boolean(saved.quickUsed);
            isOpen = Boolean(saved.open);
        } catch { history = []; quickUsed = false; isOpen = false; }
    }
    function saveSession() {
        history = history.slice(-20);
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ history, quickUsed, open: isOpen })); } catch { /* storage may be unavailable */ }
    }
    function renderHistory() {
        if (!history.length) addBotMessage(GREETING);
        else history.forEach(item => item.role === 'user' ? addUserMessage(item.text) : addBotMessage(item.text));
        chatQuick.style.display = quickUsed ? 'none' : '';
        if (isOpen) { chatWindow.classList.add('open'); chatToggle.style.display = 'none'; }
    }
    function openChat() {
        isOpen = true; chatWindow.classList.add('open'); chatToggle.style.display = 'none'; saveSession();
        setTimeout(() => chatInput.focus(), 200);
    }
    function closeChat() {
        isOpen = false; chatWindow.classList.remove('open'); chatToggle.style.display = 'flex'; saveSession();
    }
    function resetChat() {
        history = []; quickUsed = false; chatMessages.replaceChildren(); chatQuick.style.display = '';
        try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* storage may be unavailable */ }
        addBotMessage(GREETING); saveSession();
    }
    chatToggle.addEventListener('click', openChat);
    widget.querySelector('#chat-close').addEventListener('click', closeChat);
    widget.querySelector('#chat-reset').addEventListener('click', resetChat);
    chatQuick.addEventListener('click', event => {
        const button = event.target.closest('.chat-quick__btn');
        if (!button) return;
        quickUsed = true; chatQuick.style.display = 'none'; saveSession(); sendMessage(button.dataset.msg);
    });
    chatSend.addEventListener('click', () => {
        const text = chatInput.value.trim();
        if (text) { sendMessage(text); chatInput.value = ''; }
    });
    chatInput.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); const text = chatInput.value.trim();
            if (text) { sendMessage(text); chatInput.value = ''; }
        }
    });

    function mapErrorToMessage(code, status) {
        const messages = {
            EMPTY_MESSAGE: 'Bạn hãy nhập câu hỏi nhé.', MESSAGE_TOO_LONG: 'Tin nhắn hơi dài, bạn rút gọn giúp mình nhé.',
            RATE_LIMITED: 'Bạn gửi hơi nhanh, đợi vài giây rồi thử lại nhé.', AI_OVERLOADED: 'Trợ lý đang quá tải, vui lòng thử lại sau ít giây.',
            AI_TIMEOUT: 'Trợ lý phản hồi chậm, bạn thử lại nhé.', AI_BLOCKED: 'Mình chưa trả lời được câu này, bạn hỏi cách khác nhé.',
            NO_API_KEY: 'Trợ lý AI đang bảo trì. Liên hệ hotline 1800.6301.', SERVER_ERROR: 'Có lỗi xảy ra, vui lòng thử lại sau.'
        };
        if (code === 'NETWORK_ERROR') return 'Không kết nối được máy chủ, kiểm tra mạng và thử lại.';
        if (messages[code]) return messages[code];
        return status === 429 ? messages.RATE_LIMITED : status === 503 ? messages.AI_OVERLOADED : status === 504 ? messages.AI_TIMEOUT : messages.SERVER_ERROR;
    }
    function addRetryButton(text) {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'chat-retry'; button.textContent = 'Thử lại';
        button.addEventListener('click', () => { button.disabled = true; sendMessage(text, true); });
        const row = document.createElement('div'); row.className = 'chat-msg chat-msg--bot'; row.appendChild(button); chatMessages.appendChild(row); scrollBottom();
    }
    async function sendMessage(text, retry = false) {
        if (isTyping || !text) return;
        if (!retry) { addUserMessage(text); history.push({ role: 'user', text }); saveSession(); }
        isTyping = true; chatSend.disabled = true; chatInput.disabled = true;
        const typingEl = addTyping(); const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 25_000);
        try {
            const response = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, history: history.slice(-10) }), signal: controller.signal });
            const data = await response.json(); typingEl.remove();
            if (!response.ok) {
                if (!retry) history.pop();
                addBotMessage(mapErrorToMessage(data.code, response.status)); addRetryButton(text); saveSession(); return;
            }
            const reply = data.reply || 'Xin lỗi, tôi không hiểu câu hỏi.';
            addBotMessage(reply, data.suggested); history.push({ role: 'model', text: reply }); saveSession();
        } catch (error) {
            typingEl.remove(); if (!retry) history.pop();
            addBotMessage(mapErrorToMessage(error.name === 'AbortError' ? 'AI_TIMEOUT' : 'NETWORK_ERROR'));
            addRetryButton(text); saveSession();
        } finally {
            clearTimeout(timeout); isTyping = false; chatSend.disabled = false; chatInput.disabled = false; chatInput.focus();
        }
    }
    function addBotMessage(text, suggested = []) {
        const div = document.createElement('div'); div.className = 'chat-msg chat-msg--bot';
        div.innerHTML = `<div class="chat-msg__avatar">🤖</div><div class="chat-msg__bubble">${formatText(text)}</div>`;
        chatMessages.appendChild(div);
        if (suggested.length) renderSuggested(suggested);
        scrollBottom(); return div;
    }
    function renderSuggested(suggested) {
        const cards = document.createElement('div'); cards.className = 'chat-suggested';
        suggested.slice(0, 3).forEach(product => {
            if (!/^product\.html\?id=\d+$/.test(product.url || '')) return;
            const card = document.createElement('div'); card.className = 'chat-suggested__card';
            const name = document.createElement('strong'); name.textContent = product.name;
            const price = document.createElement('span'); price.textContent = product.price;
            const link = document.createElement('a'); link.href = product.url; link.textContent = 'Xem';
            card.append(name, price, link); cards.appendChild(card);
        });
        if (cards.childElementCount) chatMessages.appendChild(cards);
    }
    function addUserMessage(text) {
        const div = document.createElement('div'); div.className = 'chat-msg chat-msg--user';
        div.innerHTML = `<div class="chat-msg__bubble">${escapeHtml(text)}</div>`; chatMessages.appendChild(div); scrollBottom();
    }
    function addTyping() {
        const div = document.createElement('div'); div.className = 'chat-msg chat-msg--bot chat-typing';
        div.innerHTML = '<div class="chat-msg__avatar">🤖</div><div class="chat-msg__bubble"><span></span><span></span><span></span></div>';
        chatMessages.appendChild(div); scrollBottom(); return div;
    }
    function scrollBottom() { chatMessages.scrollTop = chatMessages.scrollHeight; }
    function formatText(text) {
        return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
            .replace(/\b((?:product|store|cart-detail|order-tracking|warranty|trade-in)\.html(?:\?[a-zA-Z0-9_=&%-]+)?)/g,
                '<a class="chat-link" href="$1">$1</a>').replace(/\n/g, '<br>');
    }
    function escapeHtml(value) {
        return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    loadSession(); renderHistory();
})();
