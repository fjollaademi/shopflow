import Link from "next/link";
import { getProducts } from "@/lib/api";

type SearchParams = Promise<{
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
}>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const data = await getProducts({ ...sp, limit: "12" });
  const page = data.page;

  const link = (p: number) => {
    const qs = new URLSearchParams();
    if (sp.q) qs.set("q", sp.q);
    if (sp.category) qs.set("category", sp.category);
    if (sp.sort) qs.set("sort", sp.sort);
    qs.set("page", String(p));
    return `/products?${qs}`;
  };

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>
      <h1>ShopFlow</h1>

      <form style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
        <input name="q" defaultValue={sp.q} placeholder="Kërko produkte..." />
        <select name="category" defaultValue={sp.category ?? ""}>
          <option value="">Të gjitha kategoritë</option>
          <option value="elektronike">Elektronike</option>
          <option value="kompjutera">Kompjutera</option>
          <option value="veshje">Veshje</option>
        </select>
        <select name="sort" defaultValue={sp.sort ?? "newest"}>
          <option value="newest">Më të rejat</option>
          <option value="price_asc">Çmimi ↑</option>
          <option value="price_desc">Çmimi ↓</option>
        </select>
        <button type="submit">Filtro</button>
      </form>

      <p>{data.total} produkte</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
        {data.items.map((p) => (
          <Link
            key={p._id}
            href={`/products/${p._id}`}
            style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, textDecoration: "none", color: "inherit" }}
          >
            <h3>{p.title}</h3>
            <p style={{ color: "#666" }}>{p.category}</p>
            <strong>{p.price.toFixed(2)} €</strong>
          </Link>
        ))}
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
        {page > 1 && <Link href={link(page - 1)}>← Pas</Link>}
        <span>Faqja {page} nga {data.pages || 1}</span>
        {page < data.pages && <Link href={link(page + 1)}>Para →</Link>}
      </div>
    </main>
  );
}
