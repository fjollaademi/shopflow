import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import { toneClass } from "@/lib/ui";
import AddToCartButton from "@/components/AddToCartButton";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main className="container">
      <Link href="/products" className="back">← Kthehu te produktet</Link>
      <div className="detail">
        <div className={`thumb ${toneClass(product.category)}`}>{product.title.charAt(0)}</div>
        <div>
          <p className="muted small">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="muted">{product.description || "Ky produkt nuk ka përshkrim."}</p>
          <span className="price detail-price">{product.price.toFixed(2)} €</span>
          <p>
            {product.stock <= 0 ? (
              <span className="badge badge-bad">Mbaroi</span>
            ) : product.stock <= 5 ? (
              <span className="badge badge-warn">Edhe {product.stock} në stok</span>
            ) : (
              <span className="badge badge-ok">Në stok</span>
            )}
          </p>
          <AddToCartButton productId={product._id} stock={product.stock} />
        </div>
      </div>
    </main>
  );
}
