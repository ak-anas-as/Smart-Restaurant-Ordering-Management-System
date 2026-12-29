import jwt from "jsonwebtoken";
import { Account } from "../models/account.model.js";

// Use: verifyAccount("admin")  ya  verifyAccount("admin", "kitchen")
export const verifyAccount =
  (...allowedRoles) =>
  async (req, res, next) => {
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

      const decoded = jwt.verify(token, process.env.ACCOUNT_JWT_SECRET);

      const account = await Account.findById(decoded.id).select("-password");

      if (!account) {
        return res.status(401).json({
          success: false,
          message: "Account not found"
        });
      }

      // Sirf wahi role jise is route ki ijazat hai
      if (allowedRoles.length > 0 && !allowedRoles.includes(account.role)) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to do this"
        });
      }

      req.account = account;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token"
      });
    }
  };