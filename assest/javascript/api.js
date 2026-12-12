

const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : 'https://dominhhuy-dh52300654.up.railway.app/api';
let _products = null;


async function fetchProducts() {
    if (_products) return _products;
    const res  = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Không thể tải sản phẩm');
    _products = await res.json();
    return _products;
}


async function initProducts(callback) {
    try {
        window.products = await fetchProducts();
        if (typeof callback === 'function') callback();
    } catch (err) {
        console.error('Lỗi tải sản phẩm:', err);
        if (typeof callback === 'function') callback();
    }
}


async function createOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(orderData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Lỗi đặt hàng');
    return data;
}


async function fetchOrder(code, phone) {
    const res = await fetch(
        `${API_BASE}/orders/${encodeURIComponent(code)}?phone=${encodeURIComponent(phone)}`
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Không tìm thấy đơn hàng');
    return data;
}
