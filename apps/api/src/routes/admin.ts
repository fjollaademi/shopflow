import { Router } from "express";
import { z } from "zod";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { emitToUser } from "../socket.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

router.get("/orders", async (_req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("user", "name email");
  res.json(orders);
});

const statusSchema = z.object({
  status: z.enum(["pending", "paid", "shipped", "cancelled"]),
});

router.patch("/orders/:id/status", async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success || !/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ error: "Të dhëna të pavlefshme" });
  }
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "Porosia nuk u gjet" });
  if (order.status === "cancelled") {
    return res.status(409).json({ error: "Porosia e anuluar nuk ndryshohet" });
  }

  // Anulim: stoku kthehet
  if (parsed.data.status === "cancelled") {
    for (const item of order.items) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
    }
  }

  order.status = parsed.data.status;
  await order.save();
  emitToUser(order.user.toString(), "order:status", { id: order.id, status: order.status });
  res.json(order);
});

router.get("/stats", async (_req, res) => {
  const [revenueByDay, topProducts, lowStock] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $in: ["paid", "shipped"] } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 14 },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.title",
          qty: { $sum: "$items.qty" },
          revenue: { $sum: { $multiply: ["$items.qty", "$items.priceAtPurchase"] } },
        },
      },
      { $sort: { qty: -1 } },
      { $limit: 5 },
    ]),
    Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).select("title stock").limit(10),
  ]);
  res.json({ revenueByDay, topProducts, lowStock });
});

export default router;
