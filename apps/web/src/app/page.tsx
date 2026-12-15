import { getProducts, Product } from "@/lib/api";
import HomeView from "@/components/HomeView";

export default async function Home() {
  let items: Product[] = [];
  try {
    items = (await getProducts({ limit: "4" })).items;
  } catch {}
  return <HomeView products={items} />;
}
