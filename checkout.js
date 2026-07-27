// const BASE_URL = "http://localhost:8000/api/v1";
const BASE_URL = "https://food-delivery-backend-exq5.onrender.com/api/v1";

const orderItems = document.querySelector(".order-items");
const totalPrice = document.querySelector(".total h3:last-child");
const checkoutForm = document.getElementById("checkoutForm");
const placeOrderBtn = document.querySelector(".place-order");

let cart = [];
let total = 0;

async function loadCheckoutCart() {

    const token = localStorage.getItem("accessToken");

    if (!token) {
        alert("Please login first");
        window.location.href = "index.html";
        return;
    }

    try {

        const response = await fetch(`${BASE_URL}/cart`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {

            cart = data.cart.items.map(item => ({
                id: item.food._id,
                name: item.food.name,
                price: item.food.price,
                quantity: item.quantity
            }));

            renderCheckout();

        }

    } catch (error) {

        console.log(error);

    }

}

function renderCheckout() {

    orderItems.innerHTML = "";

    total = 0;

    cart.forEach(item => {

        total += item.price * item.quantity;

        orderItems.innerHTML += `
            <div class="order-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>₹${item.price * item.quantity}</span>
            </div>
        `;

    });

    totalPrice.innerHTML = "₹" + total;

}



placeOrderBtn.addEventListener("click", async (e) => {

    e.preventDefault();

    const fullName = checkoutForm.querySelector('input[type="text"]').value.trim();
    const phone = checkoutForm.querySelector('input[type="tel"]').value.trim();
    const email = checkoutForm.querySelector('input[type="email"]').value.trim();
    const address = checkoutForm.querySelector("textarea").value.trim();
    const city = checkoutForm.querySelectorAll('input[type="text"]')[1].value.trim();
    const pincode = checkoutForm.querySelectorAll('input[type="text"]')[2].value.trim();

    if (!fullName || !phone || !email || !address || !city || !pincode) {

        alert("Please fill all fields.");
        return;
    }

    if (phone.length < 10) {
        alert("Invalid Phone Number");
        return;
    }

    if (pincode.length < 6) {
        alert("Invalid Pincode");
        return;
    }

    placeOrderBtn.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Placing Order...';

    placeOrderBtn.disabled = true;

    try {

        const token = localStorage.getItem("accessToken");
        const response = await fetch(`${BASE_URL}/orders/place`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
                items: cart.map(item => ({
                    food: item.id,
                    quantity: item.quantity
                })),
                totalAmount: total
            })

        });

        const data = await response.json();
        console.log("Place Order Response:", data);
        if (!data.success) {

            alert(data.message);
            placeOrderBtn.disabled = false;
            placeOrderBtn.innerHTML = "Place Order";
            return;
        }

        const paymentResponse = await fetch(`${BASE_URL}/payment/create-order`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
                amount: total
            })

        });

        const paymentData = await paymentResponse.json();

        console.log(paymentData);

        const options = {
            key: "rzp_test_THFG47zIbfxojK",// apni test key
            amount: paymentData.paymentOrder.amount,
            currency: paymentData.paymentOrder.currency,
            name: "Food Delivery",
            description: "Food Order",
            order_id: paymentData.paymentOrder.id,


            handler: async function (response) {
                console.log("Razorpay Response:", response);
                console.log("Order ID:", data.order._id);
                const verifyResponse = await fetch(`${BASE_URL}/payment/verify-payment`, {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        orderId: data.order._id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    })
                });

                console.log("HTTP Status:", verifyResponse.status);
                const verifyData = await verifyResponse.json();
                console.log("Verify Response:", verifyData);

                if (verifyData.success) {
                    alert("Payment Verified Successfully");
                    window.location.href = "orders.html";
                } else {
                    alert("Payment Verification Failed");
                }
            },

            theme: {
                color: "#ff6b00"
            }
        };

        const rzp = new Razorpay(options);
        rzp.open();

    } catch (error) {

        alert(error.message);
    }

    placeOrderBtn.innerHTML = "Place Order";
    placeOrderBtn.disabled = false;

});

loadCheckoutCart();