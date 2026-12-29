import mongoose from "mongoose";
import { Food } from "../models/food.model.js";
import { Table } from "../models/table.model.js";
import { TableOrder } from "../models/tableOrder.model.js";
import { emitToPanel, emitToTable } from "../socket.js";

export const placeOrder = async (req, res) => {
  try {
    const { tableNumber, token, items, paymentMethod } = req.body;

    if (!tableNumber || !token || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Table, token and items are required"
      });
    }

    // QR ka token dobara check karo
    const table = await Table.findOne({
      tableNumber,
      qrToken: token,
      isActive: true
    });

    if (!table) {
      return res.status(401).json({
        success: false,
        message: "Invalid QR code"
      });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (
        !mongoose.Types.ObjectId.isValid(item.foodId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 20
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid item or quantity"
        });
      }

      // Price database se, customer se nahi
      const food = await Food.findById(item.foodId);

      if (!food || !food.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${food ? food.name : "An item"} is not available`
        });
      }

      orderItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity
      });

      subtotal += food.price * quantity;
    }

    const order = await TableOrder.create({
      tableNumber: table.tableNumber,
      customer: req.customer._id,
      items: orderItems,
      subtotal,
      paymentMethod: paymentMethod === "online" ? "online" : "counter"
    });

    emitToPanel("order:new", order);
    emitToTable(table.tableNumber, "order:new", order);

    return res.status(201).json({
      success: true,
      message: "Order placed",
      order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


export const getTableBill = async (req, res) => {
  try {
    const { tableNumber, token } = req.query;

    if (!tableNumber || !token) {
      return res.status(400).json({
        success: false,
        message: "Table and token are required"
      });
    }

    const table = await Table.findOne({
      tableNumber,
      qrToken: token,
      isActive: true
    });

    if (!table) {
      return res.status(401).json({
        success: false,
        message: "Invalid QR code"
      });
    }

    // Is table ke saare unpaid orders
    const orders = await TableOrder.find({
      tableNumber: table.tableNumber,
      paymentStatus: "Pending"
    }).sort({ createdAt: 1 });

    // Same khana kai baar order hua ho to ek line me jod do
    const merged = {};
    let subtotal = 0;

    for (const order of orders) {
      for (const item of order.items) {
        const key = String(item.foodId);

        if (!merged[key]) {
          merged[key] = {
            name: item.name,
            price: item.price,
            quantity: 0,
            amount: 0
          };
        }

        merged[key].quantity += item.quantity;
        merged[key].amount += item.price * item.quantity;
      }

      subtotal += order.subtotal;
    }

    const gstPercent = 5;
    const gst = Math.round(subtotal * gstPercent) / 100;
    const total = Math.round((subtotal + gst) * 100) / 100;

    return res.status(200).json({
      success: true,
      tableNumber: table.tableNumber,
      orderCount: orders.length,
      items: Object.values(merged),
      subtotal,
      gstPercent,
      gst,
      total
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getTableOrders = async (req, res) => {
  try {
    const { tableNumber, token } = req.query;

    if (!tableNumber || !token) {
      return res.status(400).json({
        success: false,
        message: "Table and token are required"
      });
    }

    const table = await Table.findOne({
      tableNumber,
      qrToken: token,
      isActive: true
    });

    if (!table) {
      return res.status(401).json({
        success: false,
        message: "Invalid QR code"
      });
    }

    // Is table ke abhi tak na-chuke (unpaid) orders, naye pehle
    const orders = await TableOrder.find({
      tableNumber: table.tableNumber,
      paymentStatus: "Pending"
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};