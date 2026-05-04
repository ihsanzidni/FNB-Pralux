"use client";

import { useEffect, useState } from "react";

type MenuItem = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  prepTime: number;
  tags: string[];
};

const tables = { name: "Pralux Kitchen & Coffee", table: "A12" };
const categories = ["All", "Coffee", "Breakfast", "Main Course", "Dessert"];
const menu: MenuItem[] = [
  { id: "latte", category: "Coffee", name: "Iced Latte", description: "Espresso blend house roast dengan susu segar.", price: 47000, prepTime: 4, tags: ["Best seller"] },
  { id: "croissant", category: "Breakfast", name: "Butter Croissant", description: "Flaky pastry dengan butter aroma ringan.", price: 28000, prepTime: 2, tags: ["Fresh bake"] },
  { id: "carbonara", category: "Main Course", name: "Pasta Carbonara", description: "Creamy sauce, smoked beef, parmesan.", price: 112000, prepTime: 10, tags: ["Popular"] },
  { id: "matcha", category: "Dessert", name: "Matcha Cloud", description: "Creamy matcha mousse dan almond crumble.", price: 52000, prepTime: 4, tags: ["Dessert"] },
];

export default function Page() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [step, setStep] = useState<"menu" | "review" | "payment" | "paid">("menu");
  const [countdown, setCountdown] = useState(8 * 60);
  const [orderRef, setOrderRef] = useState("PX-A12-START");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (step !== "payment" || step === "paid") return;
    const timer = window.setInterval(() => setCountdown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const items = menu.filter((item) => category === "All" || item.category === category);
  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const item = menu.find((value) => value.id === id)!;
    return { ...item, qty, lineTotal: item.price * qty };
  });
  const subtotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const service = Math.round(subtotal * 0.05);
  const tax = Math.round((subtotal + service) * 0.1);
  const total = subtotal + service + tax;

  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">Customer point of view</span>
        <h1>Menu sampai bayar QR, semua dari meja customer.</h1>
        <p>{tables.name} - Meja {tables.table}</p>
        <div className="hero-grid">
          <Card label="Estimasi siap" value={cartItems.length ? `${Math.max(...cartItems.map((item) => item.prepTime)) + 4} menit` : "-"} />
          <Card label="Status" value={step === "paid" ? "Pembayaran berhasil" : step === "payment" ? "Menunggu pembayaran" : "Pilih menu"} />
          <Card label="Total bayar" value={formatIDR(total)} />
        </div>
      </section>

      <section className="layout">
        <div className="panel">
          <div className="panel-head">
            <h2>Digital Menu</h2>
            <div className="chips">
              {categories.map((item) => (
                <button key={item} className={item === category ? "chip active" : "chip"} onClick={() => setCategory(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="grid">
            {items.map((item) => (
              <article key={item.id} className="menu-card">
                <div className="menu-art" />
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="row"><strong>{formatIDR(item.price)}</strong><span>{item.prepTime} menit</span></div>
                <div className="tag-row">{item.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
                <button className="primary" onClick={() => setCart((current) => ({ ...current, [item.id]: (current[item.id] || 0) + 1 }))} disabled={step === "payment" || step === "paid"}>
                  Tambah ke keranjang
                </button>
              </article>
            ))}
          </div>
        </div>

        <aside className="panel checkout">
          <div className="panel-head">
            <h2>{step === "payment" ? "Bayar QRIS" : step === "paid" ? "Pembayaran berhasil" : "Review pesanan"}</h2>
          </div>

          {step === "menu" && (
            <>
              <CartList cartItems={cartItems} setCart={setCart} />
              <Summary subtotal={subtotal} service={service} tax={tax} total={total} />
              <button className="primary block" disabled={!cartItems.length} onClick={() => setStep("review")}>Review pesanan</button>
            </>
          )}

          {step === "review" && (
            <>
              <CartList cartItems={cartItems} setCart={setCart} />
              <Summary subtotal={subtotal} service={service} tax={tax} total={total} />
              <textarea className="note" placeholder="Tulis catatan untuk kitchen..." value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="primary block" disabled={!cartItems.length} onClick={() => { setStep("payment"); setOrderRef(`PX-A12-${Date.now().toString().slice(-6)}`); setCountdown(8 * 60); }}>
                Lanjut bayar QR
              </button>
            </>
          )}

          {step === "payment" && (
            <>
              <div className="qr-box">
                <strong>{orderRef}</strong>
                <div className="qr-placeholder" />
                <div className="amount">{formatIDR(total)}</div>
                <div className="muted">{formatClock(countdown)}</div>
              </div>
              <button className="primary block" onClick={() => setStep("paid")}>Saya sudah bayar</button>
            </>
          )}

          {step === "paid" && (
            <div className="success">
              <strong>Pembayaran diterima.</strong>
              <p>Order {orderRef} sudah terkirim ke outlet.</p>
              <button className="primary block" onClick={() => { setCart({}); setNote(""); setStep("menu"); }}>Mulai order baru</button>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <article className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function CartList({ cartItems, setCart }: { cartItems: Array<MenuItem & { qty: number; lineTotal: number }>; setCart: React.Dispatch<React.SetStateAction<Record<string, number>>>; }) {
  if (!cartItems.length) return <div className="empty">Keranjang masih kosong.</div>;
  return (
    <div className="stack">
      {cartItems.map((item) => (
        <article key={item.id} className="cart-item">
          <div>
            <strong>{item.name}</strong>
            <p>{item.qty}x - {formatIDR(item.lineTotal)}</p>
          </div>
          <div className="qty">
            <button onClick={() => setCart((current) => ({ ...current, [item.id]: Math.max(0, (current[item.id] || 0) - 1) }))}>-</button>
            <span>{item.qty}</span>
            <button onClick={() => setCart((current) => ({ ...current, [item.id]: (current[item.id] || 0) + 1 }))}>+</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function Summary({ subtotal, service, tax, total }: { subtotal: number; service: number; tax: number; total: number; }) {
  return (
    <div className="summary">
      <Row label="Subtotal" value={formatIDR(subtotal)} />
      <Row label="Service 5%" value={formatIDR(service)} />
      <Row label="Tax 10%" value={formatIDR(tax)} />
      <Row label="Total" value={formatIDR(total)} strong />
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean; }) {
  return (
    <div className={`row ${strong ? "strong" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatIDR(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function formatClock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
