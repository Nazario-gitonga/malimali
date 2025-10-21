const products = [
    {
        id: 1,
        name: "6kg Cooking Gas",
        category: "gases",
        price: 1800,
        description: "High-quality cooking gas cylinder for household use",
        image: "images/gas-cylinders.jpg"
    },
    {
        id: 2,
        name: "13kg Cooking Gas",
        category: "gases",
        price: 3200,
        description: "Large cooking gas cylinder perfect for families",
        image: "images/gas-cylinders.jpg"
    },
    {
        id: 3,
        name: "Persian Carpet 6x4",
        category: "carpets",
        price: 4500,
        description: "Beautiful hand-woven Persian style carpet",
        image: "images/carpet.jpeg"
    },
    {
        id: 4,
        name: "Door Mat Set",
        category: "carpets",
        price: 1200,
        description: "Set of 3 durable door mats for home entrance",
        image: "images/door-mat.jpg"
    },
    {
        id: 5,
        name: "Glass Dinner Set",
        category: "glassware",
        price: 2800,
        description: "Elegant 16-piece glass dinner set",
        image: "images/dinner-set.jpg"
    },
    {
        id: 6,
        name: "Glass Cups Set",
        category: "glassware",
        price: 1500,
        description: "Set of 6 high-quality glass cups",
        image: "images/glass-cups.jpeg"
    },
    {
        id: 7,
        name: "Plastic Chairs Set",
        category: "plastics",
        price: 3500,
        description: "Set of 4 durable plastic chairs",
        image: "images/p-chair.jpg"
    },
    {
        id: 8,
        name: "Storage Containers",
        category: "plastics",
        price: 800,
        description: "Set of 5 plastic storage containers",
        image: "images/storage-containers.jpg"
    },
    {
        id: 9,
        name: "Bathroom Carpet",
        category: "carpets",
        price: 950,
        description: "Soft and absorbent bathroom carpet",
        image: "images/bathroom-mat.jpeg"
    },
    {
        id: 10,
        name: "Glass Salad Bowl",
        category: "glassware",
        price: 650,
        description: "Large glass salad serving bowl",
        image: "images/salad-bowl.jpg"
    }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentFilter = 'all';
let currentSort = 'featured';
let displayedProducts = 6;

const productsGrid = document.getElementById('productsGrid');
const cartSidebar = document.getElementById('cartSidebar');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.querySelector('.cart-count');
const backToTop = document.getElementById('backToTop');
const toast = document.getElementById('toast');

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    renderProducts();
    setupEventListeners();
    updateCartCount();
    checkBackToTop();
}

function setupEventListeners() {
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.category;
            renderProducts();
        });
    });

    document.getElementById('sortSelect').addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderProducts();
    });

    document.getElementById('loadMoreBtn').addEventListener('click', loadMoreProducts);

    document.querySelector('.cart-icon').addEventListener('click', openCart);
    document.querySelector('.close-cart').addEventListener('click', closeCart);
    document.getElementById('overlay').addEventListener('click', closeCart);
    document.getElementById('continueShopping').addEventListener('click', closeCart);
    document.getElementById('checkoutBtn').addEventListener('click', proceedToCheckout);

    document.getElementById('inquiryForm').addEventListener('submit', handleInquiry);

    document.getElementById('newsletterForm').addEventListener('submit', handleNewsletter);

    backToTop.addEventListener('click', scrollToTop);
    window.addEventListener('scroll', checkBackToTop);

    document.querySelector('.mobile-menu-btn').addEventListener('click', toggleMobileMenu);
}

function renderProducts() {
    let filteredProducts = products;

    if (currentFilter !== 'all') {
        filteredProducts = products.filter(product => product.category === currentFilter);
    }

    filteredProducts = sortProducts(filteredProducts, currentSort);

    const productsToShow = filteredProducts.slice(0, displayedProducts);

    productsGrid.innerHTML = '';

    if (productsToShow.length === 0) {
        productsGrid.innerHTML = '<div class="no-products">No products found in this category.</div>';
        return;
    }

    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });

    const loadMoreBtn = document.getElementById('loadMoreBtn');
    loadMoreBtn.style.display = filteredProducts.length > displayedProducts ? 'block' : 'none';
}

function sortProducts(products, sortType) {
    switch (sortType) {
        case 'price-low':
            return [...products].sort((a, b) => a.price - b.price);
        case 'price-high':
            return [...products].sort((a, b) => b.price - a.price);
        case 'featured':
        default:
            return products;
    }
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const imageHTML = product.image ? 
        `<img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` :
        '';
    
    const placeholderHTML = product.image ? 
        '<div class="image-placeholder" style="display: none;">📦</div>' :
        '<div class="image-placeholder">📦</div>';

    card.innerHTML = `
        <div class="product-image">
            ${imageHTML}
            ${placeholderHTML}
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">KSh ${product.price.toLocaleString()}</div>
            <div class="product-actions">
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
                <button class="view-details" onclick="viewProductDetails(${product.id})">
                    View
                </button>
            </div>
        </div>
    `;
    return card;
}

function loadMoreProducts() {
    displayedProducts += 6;
    renderProducts();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
    showToast(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    showToast('Item removed from cart');
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        updateCart();
    }
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function renderCartItems() {
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        cartTotal.textContent = 'KSh 0';
        return;
    }

    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        const imageHTML = item.image ? 
            `<img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` :
            '';
        
        const placeholderHTML = item.image ? 
            '<div class="image-placeholder" style="display: none;">📦</div>' :
            '<div class="image-placeholder">📦</div>';

        cartItem.innerHTML = `
            <div class="cart-item-image">
                ${imageHTML}
                ${placeholderHTML}
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">KSh ${item.price.toLocaleString()}</div>
                <div class="cart-item-actions">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">
                        Remove
                    </button>
                </div>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });

    cartTotal.textContent = `KSh ${total.toLocaleString()}`;
}

function openCart() {
    cartSidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartSidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
    }

    const phoneNumber = '254743711317';
    let message = 'Hello! I would like to order the following items:\n\n';
    
    cart.forEach(item => {
        message += `• ${item.name} x${item.quantity} - KSh ${(item.price * item.quantity).toLocaleString()}\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    message += `\nTotal: KSh ${total.toLocaleString()}\n\n`;
    message += 'Please let me know the delivery details.';

    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    window.open(whatsappURL, '_blank');
    closeCart();
}

function viewProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    showToast(`Viewing details for ${product.name}`);
}

function handleInquiry(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const location = document.getElementById('location').value;
    const message = document.getElementById('message').value;

    const phoneNumber = '254743711317';
    const whatsappMessage = `Hello! My name is ${name}. ${message}\n\nPhone: ${phone}\nLocation: ${location}`;
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    window.open(whatsappURL, '_blank');
    
    e.target.reset();
    showToast('Message prepared for WhatsApp!');
}

function handleNewsletter(e) {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    
    showToast('Thank you for subscribing!');
    e.target.reset();
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function checkBackToTop() {
    if (window.pageYOffset > 300) {
        backToTop.classList.add('visible');
    } else {
        backToTop.classList.remove('visible');
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('active');
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});