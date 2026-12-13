import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import AddToCartButton from "@/components/AddToCartButton";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <Link href="/products">← Kthehu te produktet</Link>
      <h1>{product.title}</h1>
      <p style={{ color: "#666" }}>{product.category}</p>
      <p>{product.description}</p>
      <h2>{product.price.toFixed(2)} €</h2>
      <p>{product.stock > 0 ? `Në stok: ${product.stock}` : "Nuk ka stok"}</p>
      <AddToCartButton productId={product._id} stock={product.stock} />
    </main>
  );
}
