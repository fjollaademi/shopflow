import { Router, Response } from "express";
import { z } from "zod";
import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const isId = (id: string) => /^[a-f\d]{24}$/i.test(id);

async function sendCart(userId: string, res: Response) {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  const items = ((cart?.items ?? []) as any[]).filter((i) => i.product);
  const total = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  res.json({ items, total });
}

router.get("/", async (req, res) => {
  await sendCart(req.user!.id, res);
});

const addSchema = z.object({
  productId: z.string(),
  qty: z.number().int().min(1).default(1),
});

router.post("/items", async (req, res) => {
  const parsed = addSchema.safeParse(req.body);
  if (!parsed.success || !isId(parsed.data.productId)) {
    return res.status(400).json({ error: "Të dhëna të pavlefshme" });
  }
  const { productId, qty } = parsed.data;

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ error: "Produkti nuk u gjet" });

  let cart = await Cart.findOne({ user: req.user!.id });
  if (!cart) cart = new Cart({ user: req.user!.id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  const newQty = (existing?.qty ?? 0) + qty;
  if (newQty > product.stock) {
    return res.status(400).json({ error: "Nuk ka stok të mjaftueshëm" });
  }

  if (existing) existing.qty = newQty;
  else cart.items.push({ product: product._id, qty } as any);

  await cart.save();
  await sendCart(req.user!.id, res);
});

router.patch("/items/:productId", async (req, res) => {
  const { productId } = req.params;
  const parsed = z.object({ qty: z.number().int().min(1) }).safeParse(req.body);
  if (!parsed.success || !isId(productId)) {
    return res.status(400).json({ error: "Të dhëna të pavlefshme" });
  }

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ error: "Produkti nuk u gjet" });
  if (parsed.data.qty > product.stock) {
    return res.status(400).json({ error: "Nuk ka stok të mjaftueshëm" });
  }

  const cart = await Cart.findOne({ user: req.user!.id });
  const item = cart?.items.find((i) => i.product.toString() === productId);
  if (!cart || !item) return res.status(404).json({ error: "Nuk është në shportë" });

  item.qty = parsed.data.qty;
  await cart.save();
  await sendCart(req.user!.id, res);
});

router.delete("/items/:productId", async (req, res) => {
  const { productId } = req.params;
  if (!isId(productId)) return res.status(400).json({ error: "ID e pavlefshme" });
  await Cart.updateOne({ user: req.user!.id }, { $pull: { items: { product: productId } } });
  await sendCart(req.user!.id, res);
});

export default router;
