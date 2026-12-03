/**
 * admin.js — Trang quản trị LuisGaf Store
 */
(() => {
    const API = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000/api'
        : 'https://dominhhuy-dh52300654.up.railway.app/api';

    // ── Auth ────────────────────────────────────────────────────────────────
    const token = localStorage.getItem('admin_token');
    const user  = JSON.parse(localStorage.getItem('admin_user') || 'null');

    if (!token || !user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('topbar-name').textContent = user.name || user.email;

    function authHeader() {
        return { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
    }

    async function apiFetch(path, options = {}) {
        const res = await fetch(`${API}${path}`, {
            ...options,
            headers: { ...authHeader(), ...(options.headers || {}) },
        });
        if (res.status === 401 || res.status === 403) {
            logout();
            return null;
        }
        return res;
    }

    function logout() {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        window.location.href = 'index.html';
    }
    document.getElementById('logout-btn').addEventListener('click', e => { e.preventDefault(); logout(); });

    // ── Tab navigation ───────────────────────────────────────────────────────
    const TAB_TITLES = {
        stats: 'Thống kê doanh thu',
        products: 'Quản lý sản phẩm và tồn kho',
        orders: 'Quản lý đơn hàng',
        customers: 'Khách hàng',
    };

    document.querySelectorAll('.admin-sidebar__link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const tab = link.dataset.tab;
            document.querySelectorAll('.admin-sidebar__link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
            link.classList.add('active');
            document.getElementById(`tab-${tab}`).classList.add('active');
            document.getElementById('topbar-title').textContent = TAB_TITLES[tab];
            if (tab === 'stats')     loadStats();
            if (tab === 'products')  loadProducts();
            if (tab === 'orders')    loadOrders();
            if (tab === 'customers') loadCustomers();
        });
    });

    // ═══════════════════════════════════════════════════════════════════
    // TAB: THỐNG KÊ
    // ═══════════════════════════════════════════════════════════════════
    let revenueChart = null;
    let topChart     = null;

    async function loadStats() {
        const res = await apiFetch('/admin/stats');
        if (!res) return;
        const data = await res.json();
        document.getElementById('stat-revenue').textContent   = Number(data.doanhThuHomNay).toLocaleString('vi-VN') + 'đ';
        document.getElementById('stat-orders').textContent    = data.donHangMoi;
        document.getElementById('stat-low-stock').textContent = data.sapHetHang;
        document.getElementById('stat-customers').textContent = data.khachHang;

        // Đảm bảo tab stats đang visible trước khi vẽ chart
        setTimeout(() => {
            loadRevenueChart('month');
            loadTopProducts();
        }, 100);
    }

    async function loadRevenueChart(type) {
        const res = await apiFetch(`/admin/revenue?type=${type}`);
        if (!res) return;
        const data = await res.json();

        // Nếu không có dữ liệu → tạo nhãn mẫu để vẽ đường phẳng
        let labels, values;
        if (!data.length) {
            const now = new Date();
            if (type === 'month') {
                const days = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
                labels = Array.from({length: days}, (_, i) => `${String(i+1).padStart(2,'0')}/${String(now.getMonth()+1).padStart(2,'0')}`);
            } else if (type === 'year') {
                labels = Array.from({length: 12}, (_, i) => `T${i+1}`);
            } else if (type === 'week') {
                labels = Array.from({length: 7}, (_, i) => {
                    const d = new Date(now); d.setDate(d.getDate() - 6 + i);
                    return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
                });
            } else {
                labels = Array.from({length: 24}, (_, i) => `${String(i).padStart(2,'0')}:00`);
            }
            values = labels.map(() => 0);
        } else {
            labels = data.map(d => d.label);
            values = data.map(d => Number(d.revenue));
        }

        if (revenueChart) revenueChart.destroy();
        const ctx = document.getElementById('revenue-chart').getContext('2d');
        revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Doanh thu (đ)',
                    data: values,
                    borderColor: '#e44d26',
                    backgroundColor: 'rgba(228,77,38,0.08)',
                    borderWidth: 2,
                    pointRadius: 4,
                    tension: 0.3,
                    fill: true,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => Number(ctx.raw).toLocaleString('vi-VN') + 'đ'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        suggestedMax: values.every(v => v === 0) ? 1000000 : undefined,
                        ticks: {
                            callback: v => {
                                if (v === 0) return '0';
                                if (v >= 1e9) return (v/1e9).toFixed(1) + 'tỷ';
                                if (v >= 1e6) return (v/1e6).toFixed(1) + 'tr';
                                return (v/1e3).toFixed(0) + 'k';
                            }
                        }
                    }
                }
            }
        });
    }

    async function loadTopProducts() {
        const res = await apiFetch('/admin/top-products');
        if (!res) return;
        const data = await res.json();
        if (topChart) topChart.destroy();
        const ctx = document.getElementById('top-products-chart').getContext('2d');

        if (!data.length) {
            topChart = new Chart(ctx, {
                type: 'bar',
                data: { labels: ['Chưa có dữ liệu'], datasets: [{ data: [0], backgroundColor: '#eee' }] },
                options: { responsive: true, plugins: { legend: { display: false } } }
            });
            return;
        }

        topChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.name.length > 25 ? d.name.slice(0, 25) + '...' : d.name),
                datasets: [{
                    label: 'Đã bán',
                    data: data.map(d => d.sold),
                    backgroundColor: '#2196F3',
                    borderRadius: 4,
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { x: { beginAtZero: true } }
            }
        });
    }

    document.querySelectorAll('.admin-chart-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.admin-chart-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadRevenueChart(btn.dataset.type);
        });
    });

    // ═══════════════════════════════════════════════════════════════════
    // TAB: SẢN PHẨM
    // ═══════════════════════════════════════════════════════════════════
    const PRODUCT_PER_PAGE = 8;
    let allProducts = [];
    let productPage = 1;
    let editingProductId = null;

    async function loadProducts() {
        const search   = document.getElementById('product-search').value;
        const category = document.getElementById('product-category-filter').value;
        const stock    = document.getElementById('product-stock-filter').value;

        let url = `/admin/products?search=${encodeURIComponent(search)}&category=${category}&stock=${stock}`;
        const res = await apiFetch(url);
        if (!res) return;
        allProducts = await res.json();
        productPage = 1;
        renderProductTable();
    }

    function renderProductTable() {
        const start  = (productPage - 1) * PRODUCT_PER_PAGE;
        const paged  = allProducts.slice(start, start + PRODUCT_PER_PAGE);
        const tbody  = document.getElementById('product-tbody');

        const CATEGORY_LABELS = {
            laptop:'Laptop', pc:'PC', mouse:'Chuột', keyboard:'Bàn phím',
            monitor:'Màn hình', headphone:'Tai nghe', vga:'VGA', ram:'RAM', mic:'Micro', ps:'Tay cầm'
        };

        tbody.innerHTML = paged.map(p => `
            <tr>
                <td><img src="${p.img || ''}" alt="" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2250%22 height=%2250%22><rect width=%2250%22 height=%2250%22 fill=%22%23eee%22/></svg>'"></td>
                <td>${p.name}</td>
                <td>${CATEGORY_LABELS[p.slug] || p.category}</td>
                <td>${Number(p.price).toLocaleString('vi-VN')}đ</td>
                <td class="${p.stock <= 5 ? 'text-red' : ''}">${p.stock}</td>
                <td>${p.warranty ? `<span style="color:#1976D2;font-size:1.3rem"><i class="fa-solid fa-shield-halved"></i> ${p.warranty}</span>` : '<span style="color:#bbb">—</span>'}</td>
                <td><span class="badge ${p.status ? 'badge--green' : 'badge--gray'}">${p.status ? 'Đang bán' : 'Ẩn'}</span></td>
                <td>
                    <button class="action-btn action-btn--edit" onclick="editProduct(${p.id})">Sửa</button>
                    <button class="action-btn action-btn--del"  onclick="deleteProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}')">Xóa</button>
                </td>
            </tr>
        `).join('');

        renderProductPagination();
    }

    function renderProductPagination() {
        const total = Math.ceil(allProducts.length / PRODUCT_PER_PAGE);
        const el    = document.getElementById('product-pagination');
        if (total <= 1) { el.innerHTML = ''; return; }
        let html = `<button class="admin-page-btn" onclick="gotoProductPage(${productPage-1})" ${productPage===1?'disabled':''}>‹</button>`;
        for (let i = 1; i <= total; i++)
            html += `<button class="admin-page-btn ${i===productPage?'active':''}" onclick="gotoProductPage(${i})">${i}</button>`;
        html += `<button class="admin-page-btn" onclick="gotoProductPage(${productPage+1})" ${productPage===total?'disabled':''}>›</button>`;
        el.innerHTML = html;
    }

    window.gotoProductPage = p => { productPage = p; renderProductTable(); };

    // Filter events
    document.getElementById('product-search').addEventListener('input', loadProducts);
    document.getElementById('product-category-filter').addEventListener('change', loadProducts);
    document.getElementById('product-stock-filter').addEventListener('change', loadProducts);

    // ── Modal thêm/sửa ──────────────────────────────────────────────────
    const overlay = document.getElementById('product-modal-overlay');
    function openModal() { overlay.classList.add('show'); }
    function closeModal() { overlay.classList.remove('show'); editingProductId = null; }

    document.getElementById('btn-add-product').addEventListener('click', () => {
        editingProductId = null;
        document.getElementById('product-modal-title').textContent = 'Thêm sản phẩm mới';
        document.getElementById('pf-name').value     = '';
        document.getElementById('pf-category').value = '';
        document.getElementById('pf-brand').value    = '';
        document.getElementById('pf-old-price').value = '';
        document.getElementById('pf-price').value    = '';
        document.getElementById('pf-stock').value    = '';
        document.getElementById('pf-img').value      = '';
        document.getElementById('pf-desc').value     = '';
        document.getElementById('pf-warranty').value = '';
        document.getElementById('pf-featured').checked = false;
        document.getElementById('pf-status').checked   = true;
        openModal();
    });

    document.getElementById('product-modal-close').addEventListener('click', closeModal);
    document.getElementById('product-modal-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

    document.getElementById('product-modal-save').addEventListener('click', async () => {
        const name     = document.getElementById('pf-name').value.trim();
        const category = document.getElementById('pf-category').value;
        const price    = document.getElementById('pf-price').value;
        if (!name || !category || !price) { alert('Vui lòng điền đầy đủ thông tin bắt buộc (*)'); return; }

        const body = {
            name, category,
            brand:    document.getElementById('pf-brand').value.trim(),
            oldPrice: document.getElementById('pf-old-price').value || null,
            price,
            stock:    document.getElementById('pf-stock').value || 0,
            img:      document.getElementById('pf-img').value.trim(),
            desc:     document.getElementById('pf-desc').value.trim(),
            warranty: document.getElementById('pf-warranty').value.trim(),
            featured: document.getElementById('pf-featured').checked,
            status:   document.getElementById('pf-status').checked,
        };

        const url    = editingProductId ? `/admin/products/${editingProductId}` : '/admin/products';
        const method = editingProductId ? 'PUT' : 'POST';
        const res    = await apiFetch(url, { method, body: JSON.stringify(body) });
        if (!res) return;
        const data = await res.json();
        if (data.success) { closeModal(); loadProducts(); }
        else alert(data.error || 'Lỗi lưu sản phẩm');
    });

    window.editProduct = async id => {
        const p = allProducts.find(x => x.id === id);
        if (!p) return;
        editingProductId = id;
        document.getElementById('product-modal-title').textContent = 'Sửa sản phẩm';
        document.getElementById('pf-name').value      = p.name;
        document.getElementById('pf-category').value  = p.slug;
        document.getElementById('pf-brand').value     = p.brand || '';
        document.getElementById('pf-old-price').value = p.oldPrice || '';
        document.getElementById('pf-price').value     = p.price;
        document.getElementById('pf-stock').value     = p.stock;
        document.getElementById('pf-img').value       = (p.img || '').replace('./', '');
        document.getElementById('pf-desc').value      = p.desc || '';
        document.getElementById('pf-warranty').value  = p.warranty || '';
        document.getElementById('pf-featured').checked = !!p.featured;
        document.getElementById('pf-status').checked   = !!p.status;
        openModal();
    };

    window.deleteProduct = async (id, name) => {
        if (!confirm(`Xóa sản phẩm "${name}"?`)) return;
        const res = await apiFetch(`/admin/products/${id}`, { method: 'DELETE' });
        if (!res) return;
        const data = await res.json();
        if (data.success) loadProducts();
        else alert(data.error || 'Lỗi xóa sản phẩm');
    };

    // ═══════════════════════════════════════════════════════════════════
    // TAB: ĐƠN HÀNG
    // ═══════════════════════════════════════════════════════════════════
    let allOrders       = [];
    let selectedOrderId = null;
    let currentOrderStatus = '';

    async function loadOrders() {
        const res = await apiFetch(`/admin/orders?status=${encodeURIComponent(currentOrderStatus)}`);
        if (!res) return;
        allOrders = await res.json();
        renderOrderTable();
        document.getElementById('order-detail-panel').classList.remove('show');
        selectedOrderId = null;
    }

    const STATUS_BADGE = {
        'Chờ xác nhận': 'badge--orange',
        'Đã xác nhận':  'badge--blue',
        'Đang giao':    'badge--purple',
        'Hoàn thành':   'badge--green',
        'Đã hủy':       'badge--red',
    };

    function renderOrderTable() {
        const tbody = document.getElementById('order-tbody');
        if (!allOrders.length) { tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#999">Không có đơn hàng</td></tr>'; return; }
        tbody.innerHTML = allOrders.map(o => `
            <tr style="cursor:pointer" onclick="selectOrder(${o.id}, '${o.code}', '${o.status}')">
                <td><strong>${o.code}</strong></td>
                <td>${o.name}</td>
                <td>${new Date(o.date).toLocaleDateString('vi-VN')}</td>
                <td>${Number(o.total).toLocaleString('vi-VN')}đ</td>
                <td>${o.payment}</td>
                <td><span class="badge ${STATUS_BADGE[o.status] || 'badge--gray'}">${o.status}</span></td>
            </tr>
        `).join('');
    }

    window.selectOrder = (id, code, status) => {
        selectedOrderId = id;
        document.getElementById('order-detail-panel').classList.add('show');
        document.getElementById('order-detail-title').textContent = `Cập nhật trạng thái đơn đang chọn (${code}):`;
        document.getElementById('order-status-select').value = status;
    };

    document.getElementById('btn-update-order').addEventListener('click', async () => {
        if (!selectedOrderId) return;
        const status = document.getElementById('order-status-select').value;
        const res = await apiFetch(`/admin/orders/${selectedOrderId}/status`, {
            method: 'PUT', body: JSON.stringify({ status }),
        });
        if (!res) return;
        const data = await res.json();
        if (data.success) { alert('Cập nhật thành công!'); loadOrders(); }
        else alert(data.error || 'Lỗi cập nhật');
    });

    document.getElementById('order-filter-tabs').addEventListener('click', e => {
        const btn = e.target.closest('.order-filter-tab');
        if (!btn) return;
        document.querySelectorAll('.order-filter-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentOrderStatus = btn.dataset.status;
        loadOrders();
    });

    // ═══════════════════════════════════════════════════════════════════
    // TAB: KHÁCH HÀNG
    // ═══════════════════════════════════════════════════════════════════
    async function loadCustomers() {
        const res = await apiFetch('/admin/customers');
        if (!res) return;
        const data = await res.json();
        const tbody = document.getElementById('customer-tbody');
        if (!data.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#999">Chưa có khách hàng</td></tr>';
            return;
        }
        tbody.innerHTML = data.map(c => `
            <tr>
                <td>${c.name || '—'}</td>
                <td>${c.phone || '—'}</td>
                <td>${c.username ? `<span style="font-size:1.2rem;color:#666">${c.username}</span>` : '<span style="color:#bbb;font-size:1.2rem">Khách vãng lai</span>'}</td>
                <td>${c.orderCount}</td>
                <td>${Number(c.totalSpent).toLocaleString('vi-VN')}đ</td>
                <td>${c.createdAt ? new Date(c.createdAt).toLocaleDateString('vi-VN') : '—'}</td>
            </tr>
        `).join('');
    }

    // ── Khởi tạo ────────────────────────────────────────────────────────
    loadStats();
})();
