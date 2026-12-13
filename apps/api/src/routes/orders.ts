import { Router } from "express";
import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { requireAuth } from "../middleware/auth.js";
import { emitToAdmins } from "../socket.js";

const router = Router();
router.use(requireAuth);

router.post("/checkout", async (req, res) => {
  const cart = await Cart.findOne({ user: req.user!.id }).populate("items.product");
  const cartItems = ((cart?.items ?? []) as any[]).filter((i) => i.product);
  if (cartItems.length === 0) {
    return res.status(400).json({ error: "Shporta është bosh" });
  }

  // Zbritje atomike: vetëm nëse stock >= qty. Nëse dështon diçka, kthejmë mbrapsht.
  const reserved: { id: string; qty: number }[] = [];
  for (const item of cartItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product._id, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } }
    );
    if (!updated) {
      for (const r of reserved) {
        await Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } });
      }
      return res
        .status(409)
        .json({ error: `Nuk ka stok të mjaftueshëm për "${item.product.title}"` });
    }
    reserved.push({ id: item.product._id.toString(), qty: item.qty });
  }

  const items = cartItems.map((i) => ({
    product: i.product._id,
    title: i.product.title,
    qty: i.qty,
    priceAtPurchase: i.product.price,
  }));
  const total = items.reduce((s, i) => s + i.priceAtPurchase * i.qty, 0);

  try {
    const order = await Order.create({ user: req.user!.id, items, total });
    await Cart.updateOne({ user: req.user!.id }, { $set: { items: [] } });
    emitToAdmins("order:new", { id: order.id, total: order.total });
    res.status(201).json(order);
  } catch (err) {
    for (const r of reserved) {
      await Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } });
    }
    res.status(500).json({ error: "Porosia nuk u krijua" });
  }
});

router.get("/", async (req, res) => {
  const orders = await Order.find({ user: req.user!.id }).sort({ createdAt: -1 });
  res.json(orders);
});

export default router;
