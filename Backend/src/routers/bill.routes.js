import { Router } from "express";
import { listBills, markTablePaid } from "../controllers/bill.controller.js";
import { verifyAccount } from "../middlewares/accountAuth.middleware.js";

const router = Router();

router.get("/", verifyAccount("admin"), listBills);
router.patch("/table/:tableNumber/pay", verifyAccount("admin"), markTablePaid);

export default router;