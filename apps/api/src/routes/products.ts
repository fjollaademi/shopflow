import { Router } from "express";
import { z } from "zod";
import { Product } from "../models/Product.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

const productSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  category: z.string().min(2),
  images: z.array(z.string()).optional(),
});

router.get("/", async (req, res) => {
  const { q, category, minPrice, maxPrice, sort, page = "1", limit = "12" } =
    req.query as Record<string, string | undefined>;

  const filter: Record<string, any> = {};
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortMap: Record<string, any> = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
  };
  const sortBy = sortMap[sort ?? "newest"] ?? sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortBy)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    items,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
  });
});

router.get("/:id", async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ error: "ID e pavlefshme" });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: "Produkti nuk u gjet" });
  res.json(product);
});

router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const product = await Product.create(parsed.data);
  res.status(201).json(product);
});

router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const product = await Product.findByIdAndUpdate(req.params.id, parsed.data, {
    new: true,
  });
  if (!product) return res.status(404).json({ error: "Produkti nuk u gjet" });
  res.json(product);
});

router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: "Produkti nuk u gjet" });
  res.status(204).send();
});

export default router;
