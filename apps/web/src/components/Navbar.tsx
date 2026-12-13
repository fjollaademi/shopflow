"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 24px",
        borderBottom: "1px solid #333",
      }}
    >
      <Link href="/products" style={{ fontWeight: 700, textDecoration: "none", color: "inherit" }}>
        ShopFlow
      </Link>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        {loading ? null : user ? (
          <>
            {user.role === "admin" && <Link href="/admin">Admin</Link>}
            <Link href="/orders">Porositë</Link>
            <Link href="/cart">Shporta</Link>
            <span>Përshëndetje, {user.name}</span>
            <button onClick={logout}>Dil</button>
          </>
        ) : (
          <>
            <Link href="/login">Hyr</Link>
            <Link href="/register">Regjistrohu</Link>
          </>
        )}
      </div>
    </nav>
  );
}
