import crypto from "crypto";
import { Otp } from "../models/otp.model.js";
import { sendOtpSms } from "../utils/sendSms.js";
import jwt from "jsonwebtoken";
import { Customer } from "../models/customer.model.js";

const hashOtp = (otp) =>
  crypto.createHash("sha256").update(otp).digest("hex");

export const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;

    // 10 digit ka number hona chahiye
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10 digit phone number"
      });
    }

    // 6 digit ka random OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Is number ka purana OTP hata do
    await Otp.deleteMany({ phone });

    // Naya OTP save karo (5 minute tak chalega)
    await Otp.create({
      phone,
      otpHash: hashOtp(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    const demoMode = process.env.SHOW_DEMO_OTP === "true";

    if (demoMode) {
      // Demo mode: SMS nahi bhejna, OTP screen par dikhega
      console.log(`[DEMO MODE] OTP for ${phone}: ${otp}`);
    } else {
      const sent = await sendOtpSms(phone, otp);

      if (!sent) {
        return res.status(500).json({
          success: false,
          message: "Could not send OTP, try again"
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "OTP sent",
      ...(demoMode ? { demoOtp: otp } : {})
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone and OTP are required"
      });
    }

    const record = await Otp.findOne({ phone });

    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired, request a new one"
      });
    }

    // 5 se zyada galat try par OTP band
    if (record.attempts >= 5) {
      await Otp.deleteMany({ phone });
      return res.status(429).json({
        success: false,
        message: "Too many wrong attempts, request a new OTP"
      });
    }

    if (record.otpHash !== hashOtp(String(otp))) {
      record.attempts += 1;
      await record.save();

      return res.status(400).json({
        success: false,
        message: "Wrong OTP"
      });
    }

    // OTP sahi hai, ab use hata do
    await Otp.deleteMany({ phone });

    // Customer pehle se hai to wahi, nahi to naya banao
    let customer = await Customer.findOne({ phone });
    if (!customer) {
      customer = await Customer.create({ phone });
    }

    const token = jwt.sign(
      { id: customer._id, role: "customer" },
      process.env.CUSTOMER_JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      customer: { id: customer._id, phone: customer.phone }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};