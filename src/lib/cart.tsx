"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import {
  addToCart,
  loadCart,
  mergeCart,
  removeFromCart,
  setCartQty,
} from "@/lib/actions/cart";

export type CartItem = {
  slug: string;
  name: string;
  price: number;
  image: string;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
};

const STORAGE_KEY = "shop-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

function readLocal(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
  authed,
  initialItems,
}: {
  children: React.ReactNode;
  authed: boolean;
  initialItems: CartItem[] | null;
}) {
  const [items, setItems] = useState<CartItem[]>(initialItems ?? []);
  const [ready, setReady] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const local = readLocal();

    if (!authed) {
      setItems(local);
      setReady(true);
      return;
    }

    // User sudah login: hapus localStorage secara sinkron agar StrictMode tidak merge dua kali, lalu gabungkan ke database.
    if (local.length > 0) {
      localStorage.removeItem(STORAGE_KEY);
      (async () => {
        await mergeCart(local.map((i) => ({ slug: i.slug, qty: i.qty })));
        setItems(await loadCart());
        setReady(true);
      })();
      return;
    }

    setReady(true);
    // Hanya saat mount. Keadaan awal sudah dikirim dari server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tamu: simpan ke localStorage setiap perubahan.
  useEffect(() => {
    if (ready && !authed)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready, authed]);

  const value = useMemo<CartContextValue>(() => {
    // Setelah aksi ke server, ambil ulang agar stok dan batas jumlah ikut terbaru.
    const sync = (action: () => Promise<unknown>) =>
      startTransition(async () => {
        try {
          await action();
        } finally {
          setItems(await loadCart());
        }
      });

    const add: CartContextValue["add"] = (item) => {
      setItems((prev) => {
        const found = prev.find((i) => i.slug === item.slug);
        return found
          ? prev.map((i) =>
              i.slug === item.slug ? { ...i, qty: i.qty + 1 } : i
            )
          : [...prev, { ...item, qty: 1 }];
      });
      if (authed) sync(() => addToCart(item.slug));
    };

    const setQty: CartContextValue["setQty"] = (slug, qty) => {
      setItems((prev) =>
        qty <= 0
          ? prev.filter((i) => i.slug !== slug)
          : prev.map((i) => (i.slug === slug ? { ...i, qty } : i))
      );
      if (authed) sync(() => setCartQty(slug, qty));
    };

    const remove: CartContextValue["remove"] = (slug) => {
      setItems((prev) => prev.filter((i) => i.slug !== slug));
      if (authed) sync(() => removeFromCart(slug));
    };

    return {
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.price * i.qty, 0),
      add,
      setQty,
      remove,
    };
  }, [items, ready, authed, startTransition]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart harus dipakai di dalam CartProvider");
  return ctx;
}
