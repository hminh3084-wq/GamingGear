const API_AUTH = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api/auth'
    : 'https://gaminggear-production.up.railway.app/api/auth';

const loginBtn      = document.querySelector('.header__login');
const modal         = document.querySelector('.modal');
const modalOverlay  = document.querySelector('.modal__overlay');
const loginForm     = document.querySelector('.auth-form--login');
const registerForm  = document.querySelector('.auth-form--register');
const switchBtns    = document.querySelectorAll('.auth-form__switch-btn');

// ── Kiểm tra đã đăng nhập chưa ───────────────────────────────────────────────
function getCurrentUser() {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('user_token');
    const user  = JSON.parse(localStorage.getItem('admin_user') || localStorage.getItem('user_info') || 'null');
    return { token, user };
}

function updateLoginBtn() {
    const { user } = getCurrentUser();
    if (user) {
        loginBtn.innerHTML = `<i class="fa-regular fa-user"></i><span>${user.name || user.email}</span>`;
        loginBtn.style.cursor = 'default';
    } else {
        loginBtn.innerHTML = `<i class="fa-regular fa-user"></i><span>Đăng nhập</span>`;
        loginBtn.style.cursor = 'pointer';
    }
}
updateLoginBtn();

// ── Mở modal ─────────────────────────────────────────────────────────────────
loginBtn.addEventListener('click', e => {
    e.preventDefault();
    const { user } = getCurrentUser();
    if (user) {
        // Đã đăng nhập → hiện menu
        showUserMenu();
        return;
    }
    // Hiện login form (login không cần class active, register cần active để hiện)
    loginForm.classList.remove('active');
    registerForm.classList.remove('active');
    modal.classList.add('active');
});

function showUserMenu() {
    const { user } = getCurrentUser();
    if (!user) return;
    const existing = document.getElementById('user-dropdown');
    if (existing) { existing.remove(); return; }

    const div = document.createElement('div');
    div.id = 'user-dropdown';
    div.style.cssText = `
        position:absolute; top:60px; right:20px; background:#fff;
        border-radius:8px; box-shadow:0 4px 20px rgba(0,0,0,0.15);
        padding:8px 0; z-index:9999; min-width:160px;
    `;
    div.innerHTML = `
        <div style="padding:10px 16px; font-size:1.4rem; font-weight:600; border-bottom:1px solid #eee">${user.name || user.email}</div>
        ${user.role === 'admin' ? `<a href="admin.html" style="display:block;padding:10px 16px;font-size:1.4rem;color:#333;text-decoration:none;">⚙️ Trang quản trị</a>` : ''}
        <a href="#" id="logout-link" style="display:block;padding:10px 16px;font-size:1.4rem;color:#e44d26;text-decoration:none;">Đăng xuất</a>
    `;
    document.body.appendChild(div);

    document.getElementById('logout-link').addEventListener('click', e => {
        e.preventDefault();
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        localStorage.removeItem('user_token');
        localStorage.removeItem('user_info');
        div.remove();
        updateLoginBtn();
    });

    setTimeout(() => {
        document.addEventListener('click', function handler(e) {
            if (!div.contains(e.target) && e.target !== loginBtn) {
                div.remove();
                document.removeEventListener('click', handler);
            }
        });
    }, 100);
}

// ── Đóng modal ───────────────────────────────────────────────────────────────
modalOverlay.addEventListener('click', () => closeModal());

switchBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Toggle: nếu register đang active → về login, ngược lại → sang register
        if (registerForm.classList.contains('active')) {
            registerForm.classList.remove('active');
        } else {
            registerForm.classList.add('active');
        }
    });
});

function showError(input, msg) {
    let err = input.parentElement.querySelector('.auth-form__error');
    if (!err) {
        err = document.createElement('span');
        err.className = 'auth-form__error';
        err.style.cssText = 'color:red;font-size:1.2rem;display:block;margin-top:4px';
        input.parentElement.appendChild(err);
    }
    err.textContent = msg;
    input.style.borderColor = 'red';
}

function clearError(input) {
    const err = input.parentElement.querySelector('.auth-form__error');
    if (err) err.textContent = '';
    input.style.borderColor = '';
}

function closeModal() {
    modal.classList.remove('active');
    registerForm.classList.remove('active'); // reset về login form
    modal.querySelectorAll('input').forEach(i => { i.value = ''; i.style.borderColor = ''; });
    modal.querySelectorAll('.auth-form__error').forEach(e => e.textContent = '');
}

document.querySelectorAll('.auth-form__control-back').forEach(btn => {
    btn.addEventListener('click', closeModal);
});

// ── Đăng nhập ────────────────────────────────────────────────────────────────
loginForm.querySelector('.btn--primary').addEventListener('click', async () => {
    const emailEl = loginForm.querySelector('input[type="text"]');
    const passEl  = loginForm.querySelector('input[type="password"]');
    clearError(emailEl); clearError(passEl);

    let valid = true;
    if (!emailEl.value.trim()) { showError(emailEl, 'Vui lòng nhập email'); valid = false; }
    if (!passEl.value) { showError(passEl, 'Vui lòng nhập mật khẩu'); valid = false; }
    if (!valid) return;

    try {
        const res  = await fetch(`${API_AUTH}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailEl.value.trim(), password: passEl.value }),
        });
        const data = await res.json();
        if (!res.ok) { showError(passEl, data.error || 'Đăng nhập thất bại'); return; }

        // Lưu token + user
        if (data.user.role === 'admin') {
            localStorage.setItem('admin_token', data.token);
            localStorage.setItem('admin_user', JSON.stringify(data.user));
        } else {
            localStorage.setItem('user_token', data.token);
            localStorage.setItem('user_info', JSON.stringify(data.user));
        }

        closeModal();
        updateLoginBtn();

        // Admin → chuyển trang admin
        if (data.user.role === 'admin') {
            window.location.href = 'admin.html';
        }
    } catch (err) {
        showError(passEl, 'Lỗi kết nối server');
    }
});

// ── Đăng ký ──────────────────────────────────────────────────────────────────
registerForm.querySelector('.btn--primary').addEventListener('click', async () => {
    const inputs = registerForm.querySelectorAll('input');
    const emailEl  = inputs[0];
    const passEl   = inputs[1];
    const repassEl = inputs[2];
    clearError(emailEl); clearError(passEl); clearError(repassEl);

    let valid = true;
    if (!emailEl.value.trim())   { showError(emailEl, 'Vui lòng nhập email'); valid = false; }
    if (passEl.value.length < 6) { showError(passEl, 'Mật khẩu tối thiểu 6 ký tự'); valid = false; }
    if (repassEl.value !== passEl.value) { showError(repassEl, 'Mật khẩu không khớp'); valid = false; }
    if (!valid) return;

    try {
        const res  = await fetch(`${API_AUTH}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email:    emailEl.value.trim(),
                password: passEl.value,
                name:     emailEl.value.split('@')[0],
            }),
        });
        const data = await res.json();
        if (!res.ok) { showError(emailEl, data.error || 'Đăng ký thất bại'); return; }

        alert('Đăng ký thành công! Vui lòng đăng nhập.');
        closeModal();
        registerForm.classList.remove('active');
        modal.classList.add('active');
    } catch (err) {
        showError(emailEl, 'Lỗi kết nối server');
    }
});
