/* ============================================================
   صفحة كل الأدوات — JS/tools.js
   البحث + فلترة التصنيفات
   ============================================================ */

let currentCategory = 'all';

const toolSearchInput = document.getElementById('toolSearchInput');
const catButtons = document.querySelectorAll('.cat-btn');
const toolCards = document.querySelectorAll('.tools-grid > .tool-card');

// بيفلتر الكروت حسب التصنيف المختار وكلمة البحث
function applyFilters() {
  const query = toolSearchInput.value.trim().toLowerCase();

  toolCards.forEach(card => {
    const category = card.dataset.category;
    const keywords = (card.dataset.keywords || '').toLowerCase();
    const title = card.querySelector('h3').textContent.toLowerCase();
    const desc = card.querySelector('p').textContent.toLowerCase();

    const matchesCat = (currentCategory === 'all' || category === currentCategory);
    const matchesSearch = (!query || title.includes(query) || desc.includes(query) || keywords.includes(query));

    card.style.display = (matchesCat && matchesSearch) ? 'flex' : 'none';
  });
}

// اختيار تصنيف
catButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    currentCategory = btn.dataset.category;
    catButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilters();
  });
});

// الكتابة في مربع البحث
toolSearchInput.addEventListener('input', applyFilters);
