"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "sq" | "de";
export const LANGS: Lang[] = ["en", "sq", "de"];
const LOCALES: Record<Lang, string> = { en: "en-GB", sq: "sq-AL", de: "de-DE" };
const STORAGE = "shopflow-lang";

const en = {
  "nav.home": "Home",
  "nav.products": "Products",
  "nav.orders": "Orders",
  "nav.cart": "Cart",
  "nav.admin": "Admin",
  "nav.login": "Log in",
  "nav.register": "Sign up",
  "nav.logout": "Log out",
  "home.title": "Upgrade your everyday gear",
  "home.sub": "Headphones, laptops, bags and shoes, picked for quality and delivered fast.",
  "home.cta": "Shop now",
  "home.cta2": "Browse categories",
  "home.featured": "New arrivals",
  "home.categories": "Shop by category",
  "home.viewAll": "View all",
  "feat.ship.t": "Free delivery",
  "feat.ship.d": "On orders over €50",
  "feat.secure.t": "Secure checkout",
  "feat.secure.d": "Your data stays protected",
  "feat.returns.t": "30-day returns",
  "feat.returns.d": "Changed your mind? Send it back",
  "feat.support.t": "Friendly support",
  "feat.support.d": "We reply within one working day",
  "cat.all": "All",
  "cat.electronics": "Electronics",
  "cat.computers": "Computers",
  "cat.fashion": "Fashion",
  "products.title": "Find your next favorite",
  "products.sub": "Search, filter by category and sort by price.",
  "products.search": "Search products...",
  "products.searchBtn": "Search",
  "sort.newest": "Newest",
  "sort.priceAsc": "Price: low to high",
  "sort.priceDesc": "Price: high to low",
  "products.count": "{n} products",
  "products.emptyTitle": "No products found",
  "products.emptyText": "Try another search or clear the filters.",
  "products.clear": "Clear filters",
  "stock.out": "Sold out",
  "stock.few": "Only {n} left",
  "stock.in": "In stock",
  "stock.left": "Only {n} left in stock",
  "page.prev": "← Previous",
  "page.next": "Next →",
  "page.of": "Page {p} of {n}",
  "detail.back": "← Back to products",
  "detail.noDesc": "No description yet.",
  "cart.add": "Add to cart",
  "cart.adding": "Adding...",
  "cart.added": "Added to cart.",
  "cart.view": "View cart",
  "cart.loginToBuy": "Log in to buy",
  "cart.title": "Cart",
  "cart.loading": "Loading...",
  "cart.needLogin": "Log in to see your cart",
  "cart.emptyTitle": "Your cart is empty",
  "cart.emptyText": "Add a product to get started.",
  "cart.shop": "Browse products",
  "cart.summary": "Summary",
  "cart.total": "Total",
  "cart.checkout": "Place order",
  "cart.placing": "Placing order...",
  "cart.remove": "Remove",
  "cart.dec": "Decrease quantity",
  "cart.inc": "Increase quantity",
  "orders.title": "My orders",
  "orders.live": "Status updates live",
  "orders.offline": "Live updates offline",
  "orders.needLogin": "Log in to see your orders",
  "orders.emptyTitle": "No orders yet",
  "status.pending": "Pending",
  "status.paid": "Paid",
  "status.shipped": "Shipped",
  "status.cancelled": "Cancelled",
  "auth.login.title": "Log in",
  "auth.login.sub": "Log in to see your cart and orders.",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.loggingIn": "Logging in...",
  "auth.noAccount": "Don't have an account?",
  "auth.register.title": "Create account",
  "auth.register.sub": "You only need a name, an email and a password.",
  "auth.name": "Name",
  "auth.passwordMin": "Password (min. 8 characters)",
  "auth.creating": "Creating...",
  "auth.haveAccount": "Already have an account?",
  "err.email": "This email is already registered",
  "err.invalid": "Invalid details",
  "err.credentials": "Wrong email or password",
  "err.userNotFound": "User not found",
  "err.noToken": "Token missing",
  "err.badToken": "Invalid or expired token",
  "err.forbidden": "You don't have permission",
  "err.badId": "Invalid ID",
  "err.productNotFound": "Product not found",
  "err.stock": "Not enough stock",
  "err.stockFor": "Not enough stock for \"{name}\"",
  "err.notInCart": "Not in cart",
  "err.cartEmpty": "Your cart is empty",
  "err.orderFailed": "The order could not be created",
  "err.orderNotFound": "Order not found",
  "err.orderCancelled": "A cancelled order can't be changed",
  "err.server": "Could not reach the server",
  "err.generic": "Something went wrong",
  "footer.about": "ShopFlow is a full-stack demo store built with Next.js, Express and MongoDB.",
  "footer.shop": "Shop",
  "footer.account": "Account",
  "footer.contact": "Contact",
  "footer.hours": "Mon–Fri, 9:00–17:00",
  "footer.visit": "Find us on the map",
  "footer.openMap": "Open in OpenStreetMap",
  "footer.rights": "All rights reserved.",
  "footer.demo": "Demo project, no real orders.",
};

export type Key = keyof typeof en;
type Dict = Record<Key, string>;

const sq: Dict = {
  "nav.home": "Ballina",
  "nav.products": "Produktet",
  "nav.orders": "Porositë",
  "nav.cart": "Shporta",
  "nav.admin": "Admin",
  "nav.login": "Hyr",
  "nav.register": "Regjistrohu",
  "nav.logout": "Dil",
  "home.title": "Përmirëso pajisjet e përditshme",
  "home.sub": "Kufje, laptopë, çanta dhe këpucë, të zgjedhura për cilësi dhe të dërguara shpejt.",
  "home.cta": "Bli tani",
  "home.cta2": "Shiko kategoritë",
  "home.featured": "Të sapoardhurat",
  "home.categories": "Bli sipas kategorisë",
  "home.viewAll": "Shiko të gjitha",
  "feat.ship.t": "Dërgesë falas",
  "feat.ship.d": "Për porosi mbi 50 €",
  "feat.secure.t": "Pagesë e sigurt",
  "feat.secure.d": "Të dhënat e tua janë të mbrojtura",
  "feat.returns.t": "Kthim brenda 30 ditëve",
  "feat.returns.d": "Ndërrove mendje? Na e ktheni",
  "feat.support.t": "Mbështetje miqësore",
  "feat.support.d": "Përgjigjemi brenda një dite pune",
  "cat.all": "Të gjitha",
  "cat.electronics": "Elektronikë",
  "cat.computers": "Kompjutera",
  "cat.fashion": "Modë",
  "products.title": "Gjej produktin e radhës",
  "products.sub": "Kërko, filtro sipas kategorisë dhe rendit sipas çmimit.",
  "products.search": "Kërko produkte...",
  "products.searchBtn": "Kërko",
  "sort.newest": "Më të rejat",
  "sort.priceAsc": "Çmimi: nga më i ulëti",
  "sort.priceDesc": "Çmimi: nga më i larti",
  "products.count": "{n} produkte",
  "products.emptyTitle": "Asnjë produkt nuk u gjet",
  "products.emptyText": "Provo një kërkim tjetër ose hiq filtrat.",
  "products.clear": "Pastro filtrat",
  "stock.out": "Mbaroi",
  "stock.few": "Edhe {n}",
  "stock.in": "Në stok",
  "stock.left": "Edhe {n} në stok",
  "page.prev": "← Para",
  "page.next": "Pas →",
  "page.of": "Faqja {p} nga {n}",
  "detail.back": "← Kthehu te produktet",
  "detail.noDesc": "Ky produkt nuk ka përshkrim.",
  "cart.add": "Shto në shportë",
  "cart.adding": "Duke shtuar...",
  "cart.added": "U shtua në shportë.",
  "cart.view": "Shiko shportën",
  "cart.loginToBuy": "Hyr për të blerë",
  "cart.title": "Shporta",
  "cart.loading": "Duke ngarkuar...",
  "cart.needLogin": "Hyr për të parë shportën",
  "cart.emptyTitle": "Shporta është bosh",
  "cart.emptyText": "Shto një produkt për të filluar.",
  "cart.shop": "Shiko produktet",
  "cart.summary": "Përmbledhja",
  "cart.total": "Totali",
  "cart.checkout": "Porosit tani",
  "cart.placing": "Duke porositur...",
  "cart.remove": "Hiq",
  "cart.dec": "Zvogëlo sasinë",
  "cart.inc": "Rrit sasinë",
  "orders.title": "Porositë e mia",
  "orders.live": "Statuset përditësohen live",
  "orders.offline": "Pa lidhje live",
  "orders.needLogin": "Hyr për të parë porositë",
  "orders.emptyTitle": "Nuk ke porosi ende",
  "status.pending": "Në pritje",
  "status.paid": "Paguar",
  "status.shipped": "Dërguar",
  "status.cancelled": "Anuluar",
  "auth.login.title": "Hyr",
  "auth.login.sub": "Hyr për të parë shportën dhe porositë e tua.",
  "auth.email": "Email",
  "auth.password": "Fjalëkalimi",
  "auth.loggingIn": "Duke hyrë...",
  "auth.noAccount": "Nuk ke llogari?",
  "auth.register.title": "Krijo llogari",
  "auth.register.sub": "Të duhen vetëm emri, emaili dhe një fjalëkalim.",
  "auth.name": "Emri",
  "auth.passwordMin": "Fjalëkalimi (min. 8 karaktere)",
  "auth.creating": "Duke krijuar...",
  "auth.haveAccount": "Ke llogari?",
  "err.email": "Ky email është regjistruar tashmë",
  "err.invalid": "Të dhëna të pavlefshme",
  "err.credentials": "Email ose fjalëkalim i gabuar",
  "err.userNotFound": "Përdoruesi nuk u gjet",
  "err.noToken": "Token mungon",
  "err.badToken": "Token i pavlefshëm ose i skaduar",
  "err.forbidden": "Nuk ke leje",
  "err.badId": "ID e pavlefshme",
  "err.productNotFound": "Produkti nuk u gjet",
  "err.stock": "Nuk ka stok të mjaftueshëm",
  "err.stockFor": "Nuk ka stok të mjaftueshëm për \"{name}\"",
  "err.notInCart": "Nuk është në shportë",
  "err.cartEmpty": "Shporta është bosh",
  "err.orderFailed": "Porosia nuk u krijua",
  "err.orderNotFound": "Porosia nuk u gjet",
  "err.orderCancelled": "Porosia e anuluar nuk ndryshohet",
  "err.server": "Nuk u lidh me serverin",
  "err.generic": "Diçka shkoi keq",
  "footer.about": "ShopFlow është një dyqan demo full-stack i ndërtuar me Next.js, Express dhe MongoDB.",
  "footer.shop": "Dyqani",
  "footer.account": "Llogaria",
  "footer.contact": "Kontakti",
  "footer.hours": "E hënë–e premte, 9:00–17:00",
  "footer.visit": "Na gjeni në hartë",
  "footer.openMap": "Hape në OpenStreetMap",
  "footer.rights": "Të gjitha të drejtat e rezervuara.",
  "footer.demo": "Projekt demo, pa porosi reale.",
};

const de: Dict = {
  "nav.home": "Startseite",
  "nav.products": "Produkte",
  "nav.orders": "Bestellungen",
  "nav.cart": "Warenkorb",
  "nav.admin": "Admin",
  "nav.login": "Anmelden",
  "nav.register": "Registrieren",
  "nav.logout": "Abmelden",
  "home.title": "Rüste dein Equipment auf",
  "home.sub": "Kopfhörer, Laptops, Taschen und Schuhe, ausgewählt für Qualität und schnell geliefert.",
  "home.cta": "Jetzt einkaufen",
  "home.cta2": "Kategorien ansehen",
  "home.featured": "Neuheiten",
  "home.categories": "Nach Kategorie einkaufen",
  "home.viewAll": "Alle ansehen",
  "feat.ship.t": "Kostenloser Versand",
  "feat.ship.d": "Ab einem Bestellwert von 50 €",
  "feat.secure.t": "Sichere Bezahlung",
  "feat.secure.d": "Deine Daten bleiben geschützt",
  "feat.returns.t": "30 Tage Rückgabe",
  "feat.returns.d": "Anders überlegt? Einfach zurückschicken",
  "feat.support.t": "Freundlicher Support",
  "feat.support.d": "Antwort innerhalb eines Werktags",
  "cat.all": "Alle",
  "cat.electronics": "Elektronik",
  "cat.computers": "Computer",
  "cat.fashion": "Mode",
  "products.title": "Finde deinen nächsten Favoriten",
  "products.sub": "Suche, filtere nach Kategorie und sortiere nach Preis.",
  "products.search": "Produkte suchen...",
  "products.searchBtn": "Suchen",
  "sort.newest": "Neueste",
  "sort.priceAsc": "Preis: aufsteigend",
  "sort.priceDesc": "Preis: absteigend",
  "products.count": "{n} Produkte",
  "products.emptyTitle": "Keine Produkte gefunden",
  "products.emptyText": "Versuche eine andere Suche oder entferne die Filter.",
  "products.clear": "Filter zurücksetzen",
  "stock.out": "Ausverkauft",
  "stock.few": "Nur noch {n}",
  "stock.in": "Auf Lager",
  "stock.left": "Nur noch {n} auf Lager",
  "page.prev": "← Zurück",
  "page.next": "Weiter →",
  "page.of": "Seite {p} von {n}",
  "detail.back": "← Zurück zu den Produkten",
  "detail.noDesc": "Noch keine Beschreibung.",
  "cart.add": "In den Warenkorb",
  "cart.adding": "Wird hinzugefügt...",
  "cart.added": "Zum Warenkorb hinzugefügt.",
  "cart.view": "Warenkorb ansehen",
  "cart.loginToBuy": "Zum Kaufen anmelden",
  "cart.title": "Warenkorb",
  "cart.loading": "Wird geladen...",
  "cart.needLogin": "Melde dich an, um deinen Warenkorb zu sehen",
  "cart.emptyTitle": "Dein Warenkorb ist leer",
  "cart.emptyText": "Füge ein Produkt hinzu, um zu starten.",
  "cart.shop": "Produkte ansehen",
  "cart.summary": "Zusammenfassung",
  "cart.total": "Gesamt",
  "cart.checkout": "Jetzt bestellen",
  "cart.placing": "Bestellung läuft...",
  "cart.remove": "Entfernen",
  "cart.dec": "Menge verringern",
  "cart.inc": "Menge erhöhen",
  "orders.title": "Meine Bestellungen",
  "orders.live": "Status wird live aktualisiert",
  "orders.offline": "Live-Updates offline",
  "orders.needLogin": "Melde dich an, um deine Bestellungen zu sehen",
  "orders.emptyTitle": "Noch keine Bestellungen",
  "status.pending": "Ausstehend",
  "status.paid": "Bezahlt",
  "status.shipped": "Versendet",
  "status.cancelled": "Storniert",
  "auth.login.title": "Anmelden",
  "auth.login.sub": "Melde dich an, um Warenkorb und Bestellungen zu sehen.",
  "auth.email": "E-Mail",
  "auth.password": "Passwort",
  "auth.loggingIn": "Anmeldung läuft...",
  "auth.noAccount": "Noch kein Konto?",
  "auth.register.title": "Konto erstellen",
  "auth.register.sub": "Du brauchst nur einen Namen, eine E-Mail und ein Passwort.",
  "auth.name": "Name",
  "auth.passwordMin": "Passwort (mind. 8 Zeichen)",
  "auth.creating": "Wird erstellt...",
  "auth.haveAccount": "Schon ein Konto?",
  "err.email": "Diese E-Mail ist bereits registriert",
  "err.invalid": "Ungültige Angaben",
  "err.credentials": "Falsche E-Mail oder falsches Passwort",
  "err.userNotFound": "Benutzer nicht gefunden",
  "err.noToken": "Token fehlt",
  "err.badToken": "Ungültiges oder abgelaufenes Token",
  "err.forbidden": "Keine Berechtigung",
  "err.badId": "Ungültige ID",
  "err.productNotFound": "Produkt nicht gefunden",
  "err.stock": "Nicht genug Bestand",
  "err.stockFor": "Nicht genug Bestand für „{name}“",
  "err.notInCart": "Nicht im Warenkorb",
  "err.cartEmpty": "Dein Warenkorb ist leer",
  "err.orderFailed": "Die Bestellung konnte nicht erstellt werden",
  "err.orderNotFound": "Bestellung nicht gefunden",
  "err.orderCancelled": "Eine stornierte Bestellung kann nicht geändert werden",
  "err.server": "Server nicht erreichbar",
  "err.generic": "Etwas ist schiefgelaufen",
  "footer.about": "ShopFlow ist ein Full-Stack-Demoshop mit Next.js, Express und MongoDB.",
  "footer.shop": "Shop",
  "footer.account": "Konto",
  "footer.contact": "Kontakt",
  "footer.hours": "Mo–Fr, 9:00–17:00",
  "footer.visit": "So findest du uns",
  "footer.openMap": "In OpenStreetMap öffnen",
  "footer.rights": "Alle Rechte vorbehalten.",
  "footer.demo": "Demoprojekt, keine echten Bestellungen.",
};

const dicts: Record<Lang, Dict> = { en, sq, de };

// Mesazhet e serverit (anglisht) -> çelësat e përkthimit
const ERR_KEYS: Record<string, Key> = {
  "This email is already registered": "err.email",
  "Invalid details": "err.invalid",
  "Wrong email or password": "err.credentials",
  "User not found": "err.userNotFound",
  "Token missing": "err.noToken",
  "Invalid or expired token": "err.badToken",
  "You don't have permission": "err.forbidden",
  "Invalid ID": "err.badId",
  "Product not found": "err.productNotFound",
  "Not enough stock": "err.stock",
  "Not in cart": "err.notInCart",
  "Your cart is empty": "err.cartEmpty",
  "The order could not be created": "err.orderFailed",
  "Order not found": "err.orderNotFound",
  "A cancelled order can't be changed": "err.orderCancelled",
};

interface Ctx {
  lang: Lang;
  locale: string;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  te: (msg?: string) => string;
  tc: (category: string) => string;
  money: (n: number) => string;
}

const I18nContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE) as Lang | null;
      if (saved && LANGS.includes(saved)) {
        setLangState(saved);
        return;
      }
      const nav = navigator.language.slice(0, 2);
      if (nav === "sq" || nav === "de") setLangState(nav);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function setLang(l: Lang) {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE, l);
    } catch {}
  }

  const dict = dicts[lang];
  const locale = LOCALES[lang];

  const t: Ctx["t"] = (key, vars) => {
    let s: string = dict[key as Key] ?? en[key as Key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
  const te: Ctx["te"] = (msg) => {
    if (!msg) return t("err.generic");
    const m = msg.match(/^Not enough stock for "(.+)"$/);
    if (m) return t("err.stockFor", { name: m[1] });
    const k = ERR_KEYS[msg];
    return k ? t(k) : msg;
  };
  const tc: Ctx["tc"] = (category) => {
    const k = `cat.${category}`;
    return k in dict ? dict[k as Key] : category;
  };
  const money = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(n);

  return (
    <I18nContext.Provider value={{ lang, locale, setLang, t, te, tc, money }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n duhet përdorur brenda LangProvider");
  return ctx;
}
