/**
 * chat.js — Widget AI tư vấn build PC / phụ kiện gaming
 * Dùng Gemini API qua backend /api/chat
 */
(() => {
    const API = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000/api/chat'
        : 'https://dominhhuy-dh52300654.up.railway.app/api/chat';

    // ── Tạo HTML widget ──────────────────────────────────────────────────────
    const widget = document.createElement('div');
    widget.className = 'chat-widget';
    widget.innerHTML = `
        <div class="chat-window" id="chat-window">
            <div class="chat-header">
                <div class="chat-header__avatar">🤖</div>
                <div class="chat-header__info">
                    <div class="chat-header__name">LuisGaf AI</div>
                    <div class="chat-header__status">Trợ lý tư vấn gaming</div>
                </div>
                <button class="chat-close" id="chat-close">&times;</button>
            </div>
            <div class="chat-messages" id="chat-messages"></div>
            <div class="chat-quick" id="chat-quick">
                <button class="chat-quick__btn" data-msg="Build PC gaming tầm 15 triệu">🖥️ PC 15tr</button>
                <button class="chat-quick__btn" data-msg="Laptop dưới 20 triệu cho sinh viên">💻 Laptop 20tr</button>
                <button class="chat-quick__btn" data-msg="Bàn phím + chuột dưới 1 triệu">⌨️ Phụ kiện 1tr</button>
                <button class="chat-quick__btn" data-msg="RAM và VGA nâng cấp PC tầm 5 triệu">💾 Nâng cấp 5tr</button>
            </div>
            <div class="chat-input-wrap">
                <input type="text" class="chat-input" id="chat-input"
                       placeholder="Nhập câu hỏi của bạn..." maxlength="300">
                <button class="chat-send" id="chat-send">
                    <i class="fa-solid fa-paper-plane"></i>
                </button>
            </div>
        </div>
        <button class="chat-toggle" id="chat-toggle" title="Tư vấn AI">
            <i class="fa-solid fa-robot"></i>
            <span class="chat-badge">AI</span>
        </button>
    `;
    document.body.appendChild(widget);

    // ── Elements ─────────────────────────────────────────────────────────────
    const chatWindow   = document.getElementById('chat-window');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput    = document.getElementById('chat-input');
    const chatSend     = document.getElementById('chat-send');
    const chatToggle   = document.getElementById('chat-toggle');
    const chatClose    = document.getElementById('chat-close');
    const chatQuick    = document.getElementById('chat-quick');

    let history  = [];
    let isOpen   = false;
    let isTyping = false;

    // ── Toggle chat ──────────────────────────────────────────────────────────
    function openChat() {
        isOpen = true;
        chatWindow.classList.add('open');
        chatToggle.style.display = 'none';
        if (chatMessages.children.length === 0) {
            addBotMessage('Xin chào! 👋 Tôi là trợ lý AI của **LuisGaf Store**.\n\nTôi có thể giúp bạn:\n- 🖥️ **Build PC** theo ngân sách\n- 💻 **Chọn laptop** phù hợp\n- ⌨️ **Tư vấn phụ kiện** gaming\n- 💾 **So sánh** các sản phẩm\n\nBạn cần tư vấn gì?');
        }
        setTimeout(() => chatInput.focus(), 200);
    }

    function closeChat() {
        isOpen = false;
        chatWindow.classList.remove('open');
        chatToggle.style.display = 'flex';
    }

    chatToggle.addEventListener('click', openChat);
    chatClose.addEventListener('click', closeChat);

    // ── Quick replies ────────────────────────────────────────────────────────
    chatQuick.addEventListener('click', e => {
        const btn = e.target.closest('.chat-quick__btn');
        if (!btn) return;
        sendMessage(btn.dataset.msg);
        chatQuick.style.display = 'none';
    });

    // ── Send message ─────────────────────────────────────────────────────────
    chatSend.addEventListener('click', () => {
        const text = chatInput.value.trim();
        if (!text) return;
        sendMessage(text);
        chatInput.value = '';
    });

    chatInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (!text) return;
            sendMessage(text);
            chatInput.value = '';
        }
    });

    async function sendMessage(text) {
        if (isTyping) return;
        chatQuick.style.display = 'none';

        // Hiện tin nhắn người dùng
        addUserMessage(text);
        history.push({ role: 'user', text });

        // Hiện typing indicator
        isTyping = true;
        chatSend.disabled = true;
        const typingEl = addTyping();

        try {
            const res = await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, history: history.slice(-8) }),
            });
            const data = await res.json();

            typingEl.remove();

            if (!res.ok) {
                addBotMessage('⚠️ Xin lỗi, có lỗi xảy ra. Vui lòng thử lại!');
                return;
            }

            const reply = data.reply || 'Xin lỗi, tôi không hiểu câu hỏi.';
            addBotMessage(reply);
            history.push({ role: 'model', text: reply });

        } catch {
            typingEl.remove();
            addBotMessage('⚠️ Lỗi kết nối server. Vui lòng thử lại!');
        } finally {
            isTyping = false;
            chatSend.disabled = false;
            chatInput.focus();
        }
    }

    // ── Render helpers ───────────────────────────────────────────────────────
    function addBotMessage(text) {
        const div = document.createElement('div');
        div.className = 'chat-msg chat-msg--bot';
        div.innerHTML = `
            <div class="chat-msg__avatar">🤖</div>
            <div class="chat-msg__bubble">${formatText(text)}</div>
        `;
        chatMessages.appendChild(div);
        scrollBottom();
        return div;
    }

    function addUserMessage(text) {
        const div = document.createElement('div');
        div.className = 'chat-msg chat-msg--user';
        div.innerHTML = `<div class="chat-msg__bubble">${escapeHtml(text)}</div>`;
        chatMessages.appendChild(div);
        scrollBottom();
        return div;
    }

    function addTyping() {
        const div = document.createElement('div');
        div.className = 'chat-msg chat-msg--bot chat-typing';
        div.innerHTML = `
            <div class="chat-msg__avatar">🤖</div>
            <div class="chat-msg__bubble">
                <span></span><span></span><span></span>
            </div>
        `;
        chatMessages.appendChild(div);
        scrollBottom();
        return div;
    }

    function scrollBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Format markdown đơn giản: **bold**, *italic*, xuống dòng
    function formatText(text) {
        return escapeHtml(text)
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
})();
