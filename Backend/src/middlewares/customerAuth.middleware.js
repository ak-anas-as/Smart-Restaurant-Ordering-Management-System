import jwt from "jsonwebtoken";
import { Customer } from "../models/customer.model.js";

export const verifyCustomer = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    const token =
      header && header.startsWith("Bearer ") ? header.split(" ")[1] : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login first"
      });
    }

    const decoded = jwt.verify(token, process.env.CUSTOMER_JWT_SECRET);

    if (decoded.role !== "customer") {
      return res.status(401).json({
        success: false,
        message: "Not allowed"
      });
    }

    const customer = await Customer.findById(decoded.id);

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Customer not found"
      });
    }

    req.customer = customer;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};