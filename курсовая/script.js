// ================== ГЛОБАЛЬНЫЕ ДАННЫЕ КОРЗИНЫ ==================
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==================
function getCartTotalQty() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotalSum() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// ================== ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ==================
function updateAllCartUI() {
    // Обновить счётчик в шапке
    const countEl = document.getElementById('cartCount');
    if (countEl) {
        countEl.textContent = getCartTotalQty();
    }
    // Обновить содержимое корзины, если она открыта
    const cartModal = document.getElementById('cartModal');
    if (cartModal && cartModal.classList.contains('active')) {
        renderCartItems();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateAllCartUI();
}

// ================== ДОБАВЛЕНИЕ / УДАЛЕНИЕ ==================
function addToCart(name, price) {
    console.log('addToCart called:', name, price);  // для отладки
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    saveCart();
    showToast(`✅ ${name} добавлен в корзину`);
}

function removeFromCart(name) {
    console.log('removeFromCart called:', name);    // для отладки
    const item = cart.find(i => i.name === name);
    if (item) {
        if (item.qty > 1) {
            item.qty -= 1;
        } else {
            // Полностью удалить, если количество стало 0
            cart = cart.filter(i => i.name !== name);
        }
        saveCart();
    }
}

// ================== ОТРИСОВКА КОРЗИНЫ В МОДАЛЬНОМ ОКНЕ ==================
function renderCartItems() {
    const container = document.getElementById('cartItemsContainer');
    const totalEl = document.getElementById('cartTotal');
    if (!container || !totalEl) return;

    container.innerHTML = '';
    if (cart.length === 0) {
        container.innerHTML = '<p>Ваша корзина пуста</p>';
        totalEl.textContent = '0';
        return;
    }

    cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        // Экранируем кавычки в названии для безопасной вставки в атрибуты
        const escapedName = item.name.replace(/'/g, "\\'").replace(/"/g, '&quot;');
        div.innerHTML = `
            <span class="cart-item-name">${item.name}</span>
            <div class="cart-item-controls">
                <button onclick="removeFromCart('${escapedName}')">−</button>
                <span>${item.qty}</span>
                <button onclick="addToCart('${escapedName}', ${item.price})">+</button>
            </div>
            <span class="cart-item-price">${item.price * item.qty} ₽</span>
        `;
        container.appendChild(div);
    });
    totalEl.textContent = getCartTotalSum();
}

// ================== УПРАВЛЕНИЕ МОДАЛЬНЫМ ОКНОМ КОРЗИНЫ ==================
function openCart() {
    renderCartItems();
    document.getElementById('cartModal').classList.add('active');
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

// ================== ОФОРМЛЕНИЕ ЗАКАЗА ==================
function checkout() {
    if (cart.length === 0) return;
    alert('Спасибо за заказ! Мы свяжемся с вами для подтверждения. (Демо-версия)');
    cart = [];
    saveCart();
    closeCart();
}

// ================== ВСПЛЫВАЮЩЕЕ УВЕДОМЛЕНИЕ ==================
function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    Object.assign(toast.style, {
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        background: 'var(--accent-green)',
        color: 'white',
        padding: '1rem 2rem',
        borderRadius: '8px',
        zIndex: '300',
        opacity: '0.9'
    });
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// ================== МОДАЛЬНОЕ ОКНО ДЛЯ ФОТО ==================
function openModal(imgSrc) {
    let modal = document.getElementById('imageModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'imageModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <span class="modal-close" onclick="closeModal()">&times;</span>
            <img src="" alt="Увеличенное фото" id="modalImg">
        `;
        document.body.appendChild(modal);
    }
    document.getElementById('modalImg').src = imgSrc;
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('imageModal');
    if (modal) modal.classList.remove('active');
}

// Закрытие модального окна при клике вне картинки
window.addEventListener('click', function(e) {
    const modal = document.getElementById('imageModal');
    if (e.target === modal) closeModal();
});

// ================== МОБИЛЬНОЕ МЕНЮ ==================
document.addEventListener('DOMContentLoaded', function() {
    const toggle = document.getElementById('menu-toggle');
    if (toggle) {
        toggle.addEventListener('click', function() {
            const nav = document.querySelector('nav ul');
            if (nav) nav.classList.toggle('open');
        });
    }

    // Первичное обновление счётчика корзины после загрузки DOM
    updateAllCartUI();
});

// ================== ВАЛИДАЦИЯ ФОРМЫ БРОНИРОВАНИЯ ==================
function validateReservation(event) {
    event.preventDefault();
    const name = document.getElementById('name')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();
    const date = document.getElementById('date')?.value;
    const msg = document.getElementById('formMessage');
    const err = document.getElementById('formError');

    if (err) err.style.display = 'none';
    if (msg) msg.style.display = 'none';

    if (!name || !phone || !date) {
        if (err) {
            err.textContent = 'Пожалуйста, заполните все обязательные поля';
            err.style.display = 'block';
        }
        return false;
    }

    if (msg) {
        msg.textContent = 'Спасибо! Мы свяжемся с вами для подтверждения бронирования';
        msg.style.display = 'block';
    }
    const form = document.getElementById('reservationForm');
    if (form) form.reset();
    return false;
}

// ================== ПОИСК ПО МЕНЮ ==================
document.getElementById('menuSearch')?.addEventListener('input', function(e) {
    const filter = e.target.value.toLowerCase();
    document.querySelectorAll('.menu-item').forEach(item => {
        const name = item.querySelector('strong')?.textContent.toLowerCase() || '';
        item.style.display = name.includes(filter) ? '' : 'none';
    });
});

// ================== ПЛАВНАЯ ПРОКРУТКА К ЯКОРЯМ ==================
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});