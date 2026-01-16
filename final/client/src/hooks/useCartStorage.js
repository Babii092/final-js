import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { calcDiscountPrice, toNumber } from '../utils/money';

const LS_KEY = 'cart_items_v1';
const CART_EVENT = 'cart_updated_v1';

const readLS = () => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLS = (items) => {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_EVENT));
};

export const useCartStorage = () => {
  const [items, setItems] = useState(() => readLS());

  useEffect(() => {
    writeLS(items);
  }, [items]);

  useEffect(() => {
    const syncFromLS = () => {
      const next = readLS();
      const a = JSON.stringify(next);
      const b = JSON.stringify(items);
      if (a !== b) setItems(next);
    };

    const onCustom = () => syncFromLS();
    const onStorage = (e) => {
      if (e.key === LS_KEY) syncFromLS();
    };

    window.addEventListener(CART_EVENT, onCustom);
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener(CART_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, [items]);

  const add = (product, qty = 1) => {
    const id = product?._id || product?.id;
    if (!id) return;

    setItems((prev) => {
      const found = prev.find((x) => x.productId === id);
      const nextQty = (found?.qty || 0) + qty;
      const stock = toNumber(product.stock, 0);

      if (stock === 0) {
        toast.error('Немає в наявності');
        return prev;
      }
      if (nextQty > stock) {
        toast.error('Недостатньо на складі');
        return prev;
      }

      if (found) return prev.map((x) => (x.productId === id ? { ...x, qty: nextQty } : x));

      return [
        ...prev,
        {
          productId: id,
          name: product.name,
          price: product.price,
          discount: product.discount || 0,
          stock: product.stock ?? 0,
          image: product.image,
          categoryId: product.categoryId,
          qty,
        },
      ];
    });

    toast.success('Додано в кошик');
  };

  const remove = (productId) => setItems((prev) => prev.filter((x) => x.productId !== productId));

  const setQty = (productId, qty) => {
    setItems((prev) =>
      prev.map((x) => {
        if (x.productId !== productId) return x;
        const stock = toNumber(x.stock, 0);
        const q = Math.max(1, Math.min(stock || 999999, toNumber(qty, 1)));
        return { ...x, qty: q };
      })
    );
  };

  const inc = (productId) => {
    const it = items.find((x) => x.productId === productId);
    if (!it) return;
    if (toNumber(it.stock, 0) && it.qty + 1 > it.stock) {
      toast.error('Недостатньо на складі');
      return;
    }
    setQty(productId, it.qty + 1);
  };

  const dec = (productId) => {
    const it = items.find((x) => x.productId === productId);
    if (!it) return;
    setQty(productId, Math.max(1, it.qty - 1));
  };

  const clear = () => setItems([]);

  const total = useMemo(() => {
    return items.reduce((sum, x) => {
      const unit = calcDiscountPrice(x.price, x.discount || 0);
      return sum + unit * toNumber(x.qty, 1);
    }, 0);
  }, [items]);

  return { items, add, remove, setQty, inc, dec, clear, total };
};
