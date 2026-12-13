export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
}

export interface ProductList {
  items: Product[];
  total: number;
  page: number;
  pages: number;
}

export async function getProducts(params: Record<string, string | undefined>): Promise<ProductList> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) qs.set(k, v);
  }
  const res = await fetch(`${API_URL}/api/products?${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Nuk u ngarkuan produktet");
  return res.json();
}

export async function getProduct(id: string): Promise<Product | null> {
  const res = await fetch(`${API_URL}/api/products/${id}`, { cache: "no-store" });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error("Nuk u ngarkua produkti");
  return res.json();
}
