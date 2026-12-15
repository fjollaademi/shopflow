import { getProducts } from "@/lib/api";
import ProductsView from "@/components/ProductsView";

type SearchParams = Promise<{ q?: string; category?: string; sort?: string; page?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const data = await getProducts({ ...sp, limit: "12" });
  return <ProductsView data={data} sp={{ q: sp.q, category: sp.category, sort: sp.sort }} />;
}
