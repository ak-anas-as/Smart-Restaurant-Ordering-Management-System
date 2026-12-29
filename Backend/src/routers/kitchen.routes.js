import { Router } from "express";
import {
  getKitchenOrders,
  updateOrderStatus
} from "../controllers/kitchenOrder.controller.js";
import { verifyAccount } from "../middlewares/accountAuth.middleware.js";

const router = Router();

router.get("/orders", verifyAccount("kitchen", "admin"), getKitchenOrders);
router.patch(
  "/orders/:id/status",
  verifyAccount("kitchen", "admin"),
  updateOrderStatus
);

export default router;