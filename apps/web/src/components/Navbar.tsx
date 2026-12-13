"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const path = usePathname();

  const item = (href: string, label: string) => (
    <Link href={href} className={`nav-link${path.startsWith(href) ? " active" : ""}`}>
      {label}
    </Link>
  );

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/products" className="brand">
          <span className="brand-mark">S</span>
          ShopFlow
        </Link>
        <nav className="nav-links">
          {item("/products", "Produktet")}
          {loading ? null : user ? (
            <>
              {user.role === "admin" && item("/admin", "Admin")}
              {item("/orders", "Porositë")}
              {item("/cart", "Shporta")}
              <span className="avatar" title={user.email}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <button className="btn btn-ghost" onClick={logout}>Dil</button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">Hyr</Link>
              <Link href="/register" className="btn btn-primary">Regjistrohu</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
