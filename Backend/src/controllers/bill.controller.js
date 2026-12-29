import { TableOrder } from "../models/tableOrder.model.js";
import { emitToPanel, emitToTable } from "../socket.js";

// Kai orders ko ek bill me jodta hai (same khana ek line me)
const buildBill = (orders, status) => {
  const merged = {};

  for (const order of orders) {
    for (const item of order.items) {
      const key = String(item.foodId);

      if (!merged[key]) {
        merged[key] = { name: item.name, price: item.price, quantity: 0 };
      }
      merged[key].quantity += item.quantity;
    }
  }

  const first = orders[0];
  const last = orders[orders.length - 1];

  return {
    id:
      status === "Paid"
        ? `${first.tableNumber}-${first.paidAt.getTime()}`
        : `table-${first.tableNumber}`,
    tableNumber: first.tableNumber,
    lines: Object.values(merged),
    method: orders.some((o) => o.paymentMethod === "online")
      ? "online"
      : "counter",
    status,
    orderCount: orders.length,
    time: status === "Paid" ? first.paidAt : last.createdAt
  };
};

const groupBy = (orders, keyFn) => {
  const map = new Map();

  for (const order of orders) {
    const key = keyFn(order);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(order);
  }

  return [...map.values()];
};

export const listBills = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [pendingOrders, paidOrders] = await Promise.all([
      TableOrder.find({ paymentStatus: "Pending" }).sort({ createdAt: 1 }),
      TableOrder.find({
        paymentStatus: "Paid",
        paidAt: { $gte: startOfToday }
      }).sort({ createdAt: 1 })
    ]);

    const pending = groupBy(pendingOrders, (o) => o.tableNumber).map((g) =>
      buildBill(g, "Pending")
    );

    const paid = groupBy(
      paidOrders,
      (o) => `${o.tableNumber}-${o.paidAt.getTime()}`
    )
      .map((g) => buildBill(g, "Paid"))
      .sort((a, b) => new Date(b.time) - new Date(a.time));

    return res.status(200).json({ success: true, pending, paid });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markTablePaid = async (req, res) => {
  try {
    const tableNumber = Number(req.params.tableNumber);

    if (!Number.isInteger(tableNumber)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid table number" });
    }

    const result = await TableOrder.updateMany(
      { tableNumber, paymentStatus: "Pending" },
      { $set: { paymentStatus: "Paid", paidAt: new Date() } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No pending bill for this table"
      });
    }

    emitToPanel("bill:paid", { tableNumber });
    emitToTable(tableNumber, "bill:paid", { tableNumber });

    return res
      .status(200)
      .json({ success: true, message: "Bill marked as paid" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};