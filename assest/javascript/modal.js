const API_AUTH = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api/auth'
    : 'https://dominhhuy-dh52300654.up.railway.app/api/auth';

const API_USER = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : 'https://dominhhuy-dh52300654.up.railway.app/api';

// ── Elements ─────────────────────────────────────────────────────────────────
const loginBtn    = document.querySelector('.header__login');
const authModal   = document.getElementById('auth-modal');
const hasModal    = !!authModal; // chỉ index.html mới có modal đầy đủ

// ── Helper: lấy user hiện tại ────────────────────────────────────────────────
function getUser()  { return JSON.parse(localStorage.getItem('admin_user') || localStorage.getItem('user_info') || 'null'); }
function getToken() { return localStorage.getItem('admin_token') || localStorage.getItem('user_token') || null; }

function saveSession(token, user) {
    if (user.role === 'admin') {
        localStorage.setItem('admin_token', token);
        localStorage.setItem('admin_user', JSON.stringify(user));
    } else {
        localStorage.setItem('user_token', token);
        localStorage.setItem('user_info', JSON.stringify(user));
    }
}

function clearSession() {
    ['admin_token','admin_user','user_token','user_info'].forEach(k => localStorage.removeItem(k));
}

// ── Cập nhật nút header ───────────────────────────────────────────────────────
function updateLoginBtn() {
    const user    = getUser();
    const profile = JSON.parse(localStorage.getItem('user_profile') || '{}');
    // Admin chỉ dùng tên từ token, không dùng user_profile
    const displayName = user?.role === 'admin'
        ? (user.name || user.email)
        : (profile.name || user?.name || user?.email || '');
    loginBtn.innerHTML = user
        ? `<i class="fa-regular fa-user"></i><span>${displayName}</span>`
        : `<i class="fa-regular fa-user"></i><span>Đăng nhập</span>`;
}
updateLoginBtn();

// ── Mở/đóng auth modal ───────────────────────────────────────────────────────
function openAuthModal(showRegister = false) {
    if (!hasModal) { window.location.href = 'index.html'; return; }
    const overlay      = authModal.querySelector('.modal__overlay');
    const formLogin    = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    if (showRegister) {
        formLogin.style.display    = 'none';
        formRegister.style.display = '';
    } else {
        formLogin.style.display    = '';
        formRegister.style.display = 'none';
    }
    authModal.classList.add('active');
}

function closeAuthModal() {
    if (!hasModal) return;
    authModal.classList.remove('active');
    const formRegister = document.getElementById('form-register');
    if (formRegister) formRegister.style.display = 'none';
    authModal.querySelectorAll('input').forEach(i => { i.value = ''; i.style.borderColor = ''; });
    authModal.querySelectorAll('.auth-form__error').forEach(e => e.textContent = '');
}

loginBtn.addEventListener('click', e => {
    e.preventDefault();
    const user = getUser();
    if (user) { showUserMenu(); return; }
    if (hasModal) openAuthModal(false);
    else window.location.href = 'index.html';
});

if (hasModal) {
    const overlay = authModal.querySelector('.modal__overlay');
    overlay.addEventListener('click', closeAuthModal);

    document.querySelectorAll('.auth-form__control-back').forEach(btn => {
        btn.addEventListener('click', closeAuthModal);
    });

    // Switch login ↔ register
    document.getElementById('switch-to-register')?.addEventListener('click', () => openAuthModal(true));
    document.getElementById('switch-to-login')?.addEventListener('click',    () => openAuthModal(false));
}

// ── Error helper ─────────────────────────────────────────────────────────────
function showErr(input, msg) {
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
function clearErr(input) {
    const e = input.parentElement.querySelector('.auth-form__error');
    if (e) e.textContent = '';
    input.style.borderColor = '';
}

// ── Đăng nhập ────────────────────────────────────────────────────────────────
if (hasModal) {
document.getElementById('btn-login')?.addEventListener('click', async () => {
    const emailEl = document.getElementById('login-email');
    const passEl  = document.getElementById('login-pass');
    clearErr(emailEl); clearErr(passEl);

    if (!emailEl.value.trim()) { showErr(emailEl, 'Vui lòng nhập tên đăng nhập'); return; }
    if (!passEl.value)         { showErr(passEl,  'Vui lòng nhập mật khẩu');     return; }

    try {
        const res  = await fetch(`${API_AUTH}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailEl.value.trim(), password: passEl.value }),
        });
        const data = await res.json();
        if (!res.ok) { showErr(passEl, data.error || 'Đăng nhập thất bại'); return; }

        saveSession(data.token, data.user);
        closeAuthModal();
        updateLoginBtn();

        if (data.user.role === 'admin') window.location.href = 'admin.html';
    } catch {
        showErr(passEl, 'Lỗi kết nối server');
    }
});

// ── Đăng ký ──────────────────────────────────────────────────────────────────
document.getElementById('btn-register')?.addEventListener('click', async () => {
    const usernameEl = document.getElementById('reg-username');
    const passEl     = document.getElementById('reg-pass');
    const repassEl   = document.getElementById('reg-repass');
    clearErr(usernameEl); clearErr(passEl); clearErr(repassEl);

    let valid = true;
    if (!usernameEl.value.trim())        { showErr(usernameEl, 'Vui lòng nhập tên đăng nhập'); valid = false; }
    if (passEl.value.length < 6)         { showErr(passEl, 'Mật khẩu tối thiểu 6 ký tự');     valid = false; }
    if (repassEl.value !== passEl.value) { showErr(repassEl, 'Mật khẩu không khớp');           valid = false; }
    if (!valid) return;

    try {
        const res  = await fetch(`${API_AUTH}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email:    usernameEl.value.trim(),
                password: passEl.value,
                name:     usernameEl.value.trim(),
            }),
        });
        const data = await res.json();
        if (!res.ok) { showErr(usernameEl, data.error || 'Đăng ký thất bại'); return; }

        alert('Đăng ký thành công! Vui lòng đăng nhập.');
        openAuthModal(false);
    } catch {
        showErr(usernameEl, 'Lỗi kết nối server');
    }
});
} // end hasModal

// ── User menu (đã đăng nhập) ──────────────────────────────────────────────────
function showUserMenu() {
    const existing = document.getElementById('user-dropdown');
    if (existing) { existing.remove(); return; }
    const user = getUser();
    if (!user) return;

    const div = document.createElement('div');
    div.id = 'user-dropdown';
    div.style.cssText = `
        position:fixed; top:70px; right:20px; background:#fff;
        border-radius:10px; box-shadow:0 4px 20px rgba(0,0,0,0.15);
        padding:8px 0; z-index:9999; min-width:180px;
    `;
    div.innerHTML = `
        <div style="padding:12px 16px;font-size:1.4rem;font-weight:600;border-bottom:1px solid #eee;color:#333">
            ${user.name || user.email}
        </div>
        <a href="#" id="menu-profile" style="display:block;padding:10px 16px;font-size:1.4rem;color:#333;text-decoration:none;">
            <i class="fa-regular fa-user" style="margin-right:8px"></i>Thông tin cá nhân
        </a>
        ${user.role === 'admin' ? `
        <a href="admin.html" style="display:block;padding:10px 16px;font-size:1.4rem;color:#333;text-decoration:none;">
            <i class="fa-solid fa-gauge" style="margin-right:8px"></i>Trang quản trị
        </a>` : ''}
        <a href="#" id="menu-logout" style="display:block;padding:10px 16px;font-size:1.4rem;color:#e44d26;text-decoration:none;border-top:1px solid #eee;margin-top:4px">
            <i class="fa-solid fa-right-from-bracket" style="margin-right:8px"></i>Đăng xuất
        </a>
    `;
    document.body.appendChild(div);

    document.getElementById('menu-profile').addEventListener('click', e => {
        e.preventDefault(); div.remove(); openProfileModal();
    });
    document.getElementById('menu-logout').addEventListener('click', e => {
        e.preventDefault(); clearSession(); div.remove(); updateLoginBtn();
    });

    setTimeout(() => {
        document.addEventListener('click', function handler(e) {
            if (!div.contains(e.target) && e.target !== loginBtn && !loginBtn.contains(e.target)) {
                div.remove();
                document.removeEventListener('click', handler);
            }
        });
    }, 100);
}

// ── Modal thông tin cá nhân ───────────────────────────────────────────────────
const profileModal = document.getElementById('profile-modal');

function openProfileModal() {
    const user = getUser();
    const info = JSON.parse(localStorage.getItem('user_profile') || '{}');
    document.getElementById('profile-name').value    = info.name    || user?.name    || '';
    document.getElementById('profile-dob').value     = info.dob     || '';
    document.getElementById('profile-phone').value   = info.phone   || '';
    document.getElementById('profile-address').value = info.address || '';
    document.getElementById('profile-email').value   = info.email   || user?.email  || '';
    profileModal.style.display = 'flex';
}

function closeProfileModal() {
    profileModal.style.display = 'none';
}

document.getElementById('profile-modal-close')?.addEventListener('click', closeProfileModal);
document.getElementById('btn-profile-cancel')?.addEventListener('click', closeProfileModal);

document.getElementById('btn-profile-save')?.addEventListener('click', async () => {
    const info = {
        name:    document.getElementById('profile-name').value.trim(),
        dob:     document.getElementById('profile-dob').value,
        phone:   document.getElementById('profile-phone').value.trim(),
        address: document.getElementById('profile-address').value.trim(),
        email:   document.getElementById('profile-email').value.trim(),
    };
    localStorage.setItem('user_profile', JSON.stringify(info));

    // Gọi API cập nhật DB nếu đang đăng nhập
    const token = getToken();
    if (token) {
        try {
            await fetch(`${API_USER}/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(info),
            });
        } catch {}
    }

    // Cập nhật tên hiển thị
    if (info.name) {
        const user = getUser();
        if (user) {
            user.name = info.name;
            if (user.role === 'admin') localStorage.setItem('admin_user', JSON.stringify(user));
            else localStorage.setItem('user_info', JSON.stringify(user));
            updateLoginBtn();
        }
    }

    alert('Lưu thông tin thành công!');
    closeProfileModal();
});
