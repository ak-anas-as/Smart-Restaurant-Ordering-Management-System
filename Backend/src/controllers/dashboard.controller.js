import { Table } from "../models/table.model.js";
import { TableOrder } from "../models/tableOrder.model.js";

const GST_PERCENT = 5;

const withGst = (subtotal) =>
  Math.round(subtotal * (100 + GST_PERCENT)) / 100;

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export const getDashboard = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const weekStart = new Date(startOfToday);
    weekStart.setDate(weekStart.getDate() - 6);

    const [orders, totalTables, busyTableNumbers, recent] = await Promise.all([
      TableOrder.find({ createdAt: { $gte: weekStart } }),
      Table.countDocuments({ isActive: true }),
      TableOrder.distinct("tableNumber", { paymentStatus: "Pending" }),
      TableOrder.find().sort({ createdAt: -1 }).limit(6)
    ]);

    // Pichhle 7 din ki kamai
    const week = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);

      const subtotal = orders
        .filter((o) => dayKey(o.createdAt) === dayKey(day))
        .reduce((sum, o) => sum + o.subtotal, 0);

      week.push({ date: day.toISOString(), amount: withGst(subtotal) });
    }

    // Aaj ke numbers
    const todayOrders = orders.filter((o) => o.createdAt >= startOfToday);
    const todayRevenue = withGst(
      todayOrders.reduce((sum, o) => sum + o.subtotal, 0)
    );
    const avgOrderValue = todayOrders.length
      ? Math.round(todayRevenue / todayOrders.length)
      : 0;

    // Sabse zyada bikne wale khane (is hafte)
    const soldMap = {};
    for (const order of orders) {
      for (const item of order.items) {
        soldMap[item.name] = (soldMap[item.name] ?? 0) + item.quantity;
      }
    }
    const topItems = Object.entries(soldMap)
      .map(([name, sold]) => ({ name, sold }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);

    // Haal ke orders
    const recentOrders = recent.map((o) => ({
      id: o._id,
      tableNumber: o.tableNumber,
      items: o.items
        .map((i) => (i.quantity > 1 ? `${i.name} ×${i.quantity}` : i.name))
        .join(", "),
      amount: withGst(o.subtotal),
      status: o.status,
      createdAt: o.createdAt
    }));

    return res.status(200).json({
      success: true,
      stats: {
        todayOrders: todayOrders.length,
        todayRevenue,
        avgOrderValue,
        busyTables: busyTableNumbers.length,
        totalTables
      },
      week,
      topItems,
      recentOrders
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};