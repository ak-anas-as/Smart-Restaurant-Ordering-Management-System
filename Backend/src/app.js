import express from "express"
import cors from "cors"
import cookieparser from "cookie-parser"
import userRouter from "./routers/user.routes.js"
import foodRouter from "./routers/food.routes.js"
import cartRouter from "./routers/cart.routes.js"
import orderRouter from "./routers/order.routes.js"
import paymentRouter from "./routers/payment.routes.js"
import tableRouter from "./routers/table.routes.js"
import customerAuthRouter from "./routers/customerAuth.routes.js"
import tableOrderRouter from "./routers/tableOrder.routes.js"
import accountAuthRouter from "./routers/accountAuth.routes.js"
import kitchenRouter from "./routers/kitchen.routes.js"
import billRouter from "./routers/bill.routes.js"
import dashboardRouter from "./routers/dashboard.routes.js"


const app = express()

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieparser());

app.use("/api/v1/users", userRouter);

app.use("/api/v1/foods", foodRouter);

app.use("/api/v1/cart", cartRouter);

app.use("/api/v1/orders", orderRouter);

app.use("/api/v1/payment", paymentRouter);

app.use("/api/v1/tables", tableRouter);

app.use("/api/v1/customer-auth", customerAuthRouter);

app.use("/api/v1/table-orders", tableOrderRouter);

app.use("/api/v1/account-auth", accountAuthRouter);

app.use("/api/v1/kitchen", kitchenRouter);

app.use("/api/v1/bills", billRouter);

app.use("/api/v1/dashboard", dashboardRouter);


export { app }