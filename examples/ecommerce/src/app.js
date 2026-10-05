const productsUrl = '/api/products';
const cartUrl = '/api/cart';
const productList = document.getElementById('product-list');
const cartList = document.getElementById('cart-list');

async function loadProducts() {
    const response = await fetch(productsUrl);
    const products = await response.json();
    renderProducts(products);
}

async function loadCart() {
    const response = await fetch(cartUrl);
    const cart = await response.json();
    renderCart(cart);
}

function renderProducts(products) {
    productList.innerHTML = products.map(product => `
        <li class="product-item">
            <h3>${product.name}</h3>
            <div class="product-meta">${product.description}</div>
            <div class="product-meta">Price: TZS ${product.price.toLocaleString()}</div>
            <div class="product-meta">Inventory: ${product.inventory}</div>
            <button data-id="${product.id}">Add to cart</button>
        </li>
    `).join('');
}

function renderCart(cart) {
    if (cart.length === 0) {
        cartList.innerHTML = '<li class="cart-item"><p>Your cart is empty.</p></li>';
        return;
    }
    cartList.innerHTML = cart.map(item => `
        <li class="cart-item">
            <h3>${item.name}</h3>
            <div class="cart-meta">Price: TZS ${item.price.toLocaleString()}</div>
            <div class="cart-meta">Quantity: ${item.quantity}</div>
        </li>
    `).join('');
}

productList.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) {return;}
    const productId = Number(button.dataset.id);
    await fetch(cartUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: 1 })
    });
    await loadCart();
});

loadProducts();
loadCart();
