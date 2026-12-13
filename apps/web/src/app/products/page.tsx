import Link from "next/link";
import { getProducts } from "@/lib/api";
import { toneClass } from "@/lib/ui";

type SearchParams = Promise<{ q?: string; category?: string; sort?: string; page?: string }>;

const CATEGORIES = [
  { value: "", label: "Të gjitha" },
  { value: "elektronike", label: "Elektronike" },
  { value: "kompjutera", label: "Kompjutera" },
  { value: "veshje", label: "Veshje" },
];

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const data = await getProducts({ ...sp, limit: "12" });
  const page = data.page;

  const href = (opts: { category?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (sp.q) qs.set("q", sp.q);
    const category = opts.category !== undefined ? opts.category : sp.category;
    if (category) qs.set("category", category);
    if (sp.sort) qs.set("sort", sp.sort);
    if (opts.page) qs.set("page", String(opts.page));
    const s = qs.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <main className="container">
      <div className="page-head">
        <h1>Gjej produktin e radhës</h1>
        <p className="muted">Kërko, filtro sipas kategorisë dhe rendit sipas çmimit.</p>
      </div>

      <form className="toolbar">
        <input className="search" name="q" defaultValue={sp.q} placeholder="Kërko produkte..." />
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        <select name="sort" defaultValue={sp.sort ?? "newest"}>
          <option value="newest">Më të rejat</option>
          <option value="price_asc">Çmimi: nga më i ulëti</option>
          <option value="price_desc">Çmimi: nga më i larti</option>
        </select>
        <button type="submit" className="btn btn-primary">Kërko</button>
      </form>

      <div className="chips">
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            href={href({ category: c.value })}
            className={`chip${(sp.category ?? "") === c.value ? " active" : ""}`}
          >
            {c.label}
          </Link>
        ))}
      </div>

      <p className="muted small">{data.total} produkte</p>

      {data.items.length === 0 ? (
        <div className="empty">
          <h3>Asnjë produkt nuk u gjet</h3>
          <p className="muted">Provo një fjalë tjetër ose hiq filtrat.</p>
          <Link href="/products" className="btn">Pastro filtrat</Link>
        </div>
      ) : (
        <div className="grid">
          {data.items.map((p) => (
            <Link key={p._id} href={`/products/${p._id}`} className="product-card">
              <div className={`thumb ${toneClass(p.category)}`}>{p.title.charAt(0)}</div>
              <div className="product-body">
                <p className="muted small">{p.category}</p>
                <h3>{p.title}</h3>
                <div className="product-foot">
                  <span className="price">{p.price.toFixed(2)} €</span>
                  {p.stock <= 0 ? (
                    <span className="badge badge-bad">Mbaroi</span>
                  ) : p.stock <= 5 ? (
                    <span className="badge badge-warn">Edhe {p.stock}</span>
                  ) : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {data.pages > 1 && (
        <div className="pagination">
          {page > 1 && <Link className="btn" href={href({ page: page - 1 })}>← Para</Link>}
          <span className="muted">Faqja {page} nga {data.pages}</span>
          {page < data.pages && <Link className="btn" href={href({ page: page + 1 })}>Pas →</Link>}
        </div>
      )}
    </main>
  );
}
