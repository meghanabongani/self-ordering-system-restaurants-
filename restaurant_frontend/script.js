let cart = [];

function loadMenu() {
    fetch('http://localhost:3000/menu')
        .then(res => res.json())
        .then(data => {
            const menuDiv = document.getElementById('menu');
            menuDiv.innerHTML = '';
            data.forEach(item => {
                const btn = `<button onclick="addToCart(${item.id}, '${item.name}', ${item.price})">Add</button>`;
                menuDiv.innerHTML += `<p>${item.name} - $${item.price} ${btn}</p>`;
            });
        });
}

function addToCart(id, name, price) {
    cart.push({ id, name, price, qty: 1 });
    showCart();
}

function showCart() {
    const cartDiv = document.getElementById('cart-items');
    cartDiv.innerHTML = '';
    cart.forEach(item => {
        cartDiv.innerHTML += `<p>${item.name} - $${item.price}</p>`;
    });
}

function submitOrder() {
    const utr = document.getElementById("utr").value;

    if (!utr || utr.length < 8) {
        alert("Please enter a valid Transaction ID");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    fetch('http://localhost:3000/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            items: cart, 
            total: total,
            utr: utr,
            payment_method: "online"   // ✅ ADD THIS
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(`Order placed successfully! Order ID: ${data.orderId}`);

        cart = [];
        showCart();

        document.getElementById("qr-section").style.display = "none";
    })
    .catch(err => {
        console.error(err);
        alert("Error placing order");
    });
}

function offlineOrder() {
    const total = cart.reduce((sum, item) => sum + item.price, 0);

    fetch('http://localhost:3000/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            items: cart, 
            total: total,
            utr: "OFFLINE",
            payment_method: "offline"   // ✅ ADD THIS
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(`Order placed (Cash)! Order ID: ${data.orderId}`);

        cart = [];
        showCart();
    })
    .catch(err => {
        console.error(err);
        alert("Error placing order");
    });
}

function goBackToCart() {
  document.querySelector(".menu").style.display = "flex";
  document.getElementById("cart").style.display = "block";
  document.getElementById("order-options").style.display = "none";
}

function goBackToOptions() {
  document.getElementById("qr-section").style.display = "none";
  document.getElementById("order-options").style.display = "block";
}

function copyUPI() {
  let upi = document.getElementById("pay-upi").innerText;
  navigator.clipboard.writeText(upi);
  alert("UPI copied ✅");
}

loadMenu();