import { Router } from "express";
import {
  placeOrder,
  getTableBill,
  getTableOrders
} from "../controllers/tableOrder.controller.js";
import { verifyCustomer } from "../middlewares/customerAuth.middleware.js";

const router = Router();

router.post("/place", verifyCustomer, placeOrder);
router.get("/bill", verifyCustomer, getTableBill);
router.get("/orders", verifyCustomer, getTableOrders);

export default router;