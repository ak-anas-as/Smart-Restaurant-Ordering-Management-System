import { Router } from "express";
import { verifyjwt } from "../middlewares/auth.middalware.js";
import { addToCart, getCart, removeFromCart } from "../controllers/cart.controller.js";

const router = Router();

router.route("/add").post(verifyjwt, addToCart)

router.route("/").get(verifyjwt, getCart)

router.route("/remove/:foodId").delete(verifyjwt, removeFromCart)


 export default router;