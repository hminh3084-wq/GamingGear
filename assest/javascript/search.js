/**
 * search.js — Xử lý thanh tìm kiếm header
 */
(() => {
    const searchInput = document.querySelector('.header__search-input');
    const searchBtn   = document.querySelector('.header__search-btn');
    if (!searchInput || !searchBtn) return;

    function doSearch() {
        const keyword = searchInput.value.trim();
        if (!keyword) return;
        window.location.href = `store.html?search=${encodeURIComponent(keyword)}`;
    }

    searchBtn.addEventListener('click', e => {
        e.preventDefault();
        doSearch();
    });

    searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') doSearch();
    });
})();
