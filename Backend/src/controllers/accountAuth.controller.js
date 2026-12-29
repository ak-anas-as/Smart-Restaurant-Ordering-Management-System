import jwt from "jsonwebtoken";
import { Account } from "../models/account.model.js";

export const loginAccount = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const account = await Account.findOne({
      email: String(email).toLowerCase().trim()
    });

    // Galat email ya galat password, dono me same message
    if (!account || !(await account.isPasswordCorrect(String(password)))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Login page par jo tab chuna (Admin ya Kitchen) wo account ka role hona chahiye
    if (role && account.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This is not a ${role} account`
      });
    }

    const token = jwt.sign(
      { id: account._id, role: account.role },
      process.env.ACCOUNT_JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      account: {
        id: account._id,
        name: account.name,
        email: account.email,
        role: account.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};