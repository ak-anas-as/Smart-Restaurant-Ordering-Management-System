// const BASE_URL = "http://localhost:8000/api/v1";
const BASE_URL = "https://food-delivery-backend-exq5.onrender.com/api/v1";

const token = localStorage.getItem("accessToken");
const ordersDiv = document.getElementById("orders");

async function loadOrders() {

    try {

        const response = await fetch(`${BASE_URL}/orders/my-orders`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }

        });

        const data = await response.json();
        console.log("Response:", data);
        if (!data.success) {

            ordersDiv.innerHTML = "<h2 class='empty'>No Orders Found</h2>";

            return;

        }

        if (data.orders.length === 0) {

            ordersDiv.innerHTML = "<h2 class='empty'>No Orders Yet</h2>";

            return;

        }

        ordersDiv.innerHTML = "";

        data.orders.forEach(order => {

            let foods = "";

            order.items.forEach(item => {

                foods += `

<div class="food">

<img src="${item.food.image}" alt="">

<div>

<h3>${item.food.name}</h3>

<p>Price : ₹${item.food.price}</p>

<p>Quantity : ${item.quantity}</p>

</div>

</div>

`;

            });

            ordersDiv.innerHTML += `

<div class="order-card">

<div class="order-header">

<div>

<h3>Order ID</h3>

<p>${order._id}</p>

</div>

<div>

<p>${new Date(order.createdAt).toLocaleString()}</p>

</div>

</div>

${foods}

<div class="bottom">

<h3>Total : ₹${order.totalAmount}</h3>

<h3 class="${order.paymentStatus == "Paid" ? "payment" : "pending"}">

${order.paymentStatus}

</h3>

<h3>${order.status}</h3>

</div>

</div>

`;

        });

    } catch (error) {

        console.log(error);

    }

}

loadOrders();