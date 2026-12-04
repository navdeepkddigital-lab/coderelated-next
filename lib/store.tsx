'use client';
import { createContext, useContext, useMemo, useState, ReactNode } from 'react';
import { TRADES, Trade, MODULES } from './data';

type Ctx = {
  trade: Trade; setTrade: (t: Trade) => void; picked: boolean;
  city: string; setCity: (c: string) => void;
  cart: string[]; toggle: (id: string) => void; cartOpen: boolean; setCartOpen: (b: boolean) => void;
  palette: boolean; setPalette: (b: boolean) => void;
};
const C = createContext<Ctx | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [trade, setT] = useState<Trade>(TRADES[2]);
  const [picked, setPicked] = useState(false);
  const [city, setCity] = useState('Phoenix');
  const [cart, setCart] = useState<string[]>(['gbp', 'city', 'track']);
  const [cartOpen, setCartOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const v = useMemo(() => ({
    trade, picked, setTrade: (t: Trade) => { setT(t); setPicked(true); },
    city, setCity, cart, cartOpen, setCartOpen, palette, setPalette,
    toggle: (id: string) => setCart(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id]),
  }), [trade, picked, city, cart, cartOpen, palette]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error('store'); return c; };
export const modById = (id: string) => MODULES.find(m => m.id === id)!;
export function recommend(cart: string[]) {
  const n = cart.length;
  if (n <= 3) return { plan: 'Local / Basic', price: 875 };
  if (n <= 6) return { plan: 'Local / Standard', price: 1050 };
  return { plan: 'Local / Premium', price: 1350 };
}
