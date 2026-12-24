/*
 * Cart kept in localStorage: adding, listing and removing items, the counter in
 * the menu and the checks of the sample checkout form. No data leaves the browser.
 * The phone number is checked against nine digits, the card against sixteen.
 */
function addToCart(buttonElement) {
    const name = buttonElement.getAttribute('data-name');
    const price = parseFloat(buttonElement.getAttribute('data-price'));
    const image = buttonElement.getAttribute('data-image');

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({ name, price, image });

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function displayCart() {
    let cartItems = document.getElementById('cartItems');
    let totalPrice = 0;

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartItems.innerHTML = '';

    cart.forEach((item, index) => {
        let itemElement = document.createElement('div');
        itemElement.classList.add('item');
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}" style="width:100px;"> 
            <span>${item.name} - $${item.price.toFixed(2)}</span>
            <button onclick="removeFromCart(${index})">Remove</button> 
        `;
        cartItems.appendChild(itemElement);

        totalPrice += item.price;
    });

    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty.</p>';
    }

    document.getElementById('totalPrice').innerText = `$${totalPrice.toFixed(2)}`;
    updateCartCount();
}

function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);

    localStorage.setItem('cart', JSON.stringify(cart));
    displayCart();
    updateCartCount();
}

function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let count = cart.length;
    document.getElementById('cartCount').textContent = count;
}

function validateAndCheckout() {
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const cardNumber = document.getElementById('cardNumber').value.trim();
    const cardMM = document.getElementById('cardMM').value.trim();
    const cardYYYY = document.getElementById('cardYYYY').value.trim();
    const cardCVV = document.getElementById('cardCVV').value.trim();

    const phoneRegex = /^[0-9]{9}$/;
    if (!phoneRegex.test(phone)) {
        alert('Please enter a phone number with nine digits.');
        return;
    }

    if (address.length < 5) {
        alert('Please enter a full address.');
        return;
    }

    const cardNumberRegex = /^[0-9]{16}$/;
    if (!cardNumberRegex.test(cardNumber)) {
        alert('Please enter a card number with sixteen digits.');
        return;
    }

    if (!(cardMM >= 1 && cardMM <= 12 && cardYYYY >= new Date().getFullYear())) {
        alert('Please enter a valid expiry date.');
        return;
    }

    const cvvRegex = /^[0-9]{3}$/;
    if (!cvvRegex.test(cardCVV)) {
        alert('Please enter a CVV code with three digits.');
        return;
    }

    alert('This is a sample shop, so no order was placed. Your cart is empty again.');

    localStorage.removeItem('cart');
    displayCart();
    updateCartCount();
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    if (window.location.pathname.includes('cart.html')) {
        displayCart();
    }
});
