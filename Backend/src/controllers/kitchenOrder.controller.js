import mongoose from "mongoose";
import { TableOrder } from "../models/tableOrder.model.js";
import { emitToPanel, emitToTable } from "../socket.js";


const NEXT_STATUS = {
  Placed: "Preparing",
  Preparing: "Ready",
  Ready: "Served"
};

export const getKitchenOrders = async (req, res) => {
  try {
    const orders = await TableOrder.find({
      status: { $in: ["Placed", "Preparing", "Ready"] }
    }).sort({ createdAt: 1 });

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

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order id"
      });
    }

    const order = await TableOrder.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (NEXT_STATUS[order.status] !== status) {
      return res.status(400).json({
        success: false,
        message: `Cannot move order from ${order.status} to ${status}`
      });
    }

    order.status = status;
    await order.save();

    emitToPanel("order:updated", order);
    emitToTable(order.tableNumber, "order:updated", order);

    return res.status(200).json({
      success: true,
      message: "Status updated",
      order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};