import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCartStorage } from '../hooks/useCartStorage';
import { useOrderMutations } from '../hooks/useOrders';
import { calcDiscountPrice, formatUAH } from '../utils/money';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, total, clear } = useCartStorage();
  const { create } = useOrderMutations();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [comment, setComment] = useState('');

  const orderItems = useMemo(() => {
    return items.map((x) => {
      const id = x.product?._id || x.productId || x._id || x.id;
      return {
        product: id,
        quantity: Number(x.qty ?? x.quantity ?? 1),
        price: Number(calcDiscountPrice(x.price, x.discount || 0)),
        name: x.name,
      };
    });
  }, [items]);

  const submit = async (e) => {
    e.preventDefault();

    if (items.length === 0) return toast.error('Кошик порожній');
    if (fullName.trim().length < 3) return toast.error('Вкажи ПІБ');
    if (!email.includes('@')) return toast.error('Некоректний email');
    if (phone.trim().length < 7) return toast.error('Некоректний телефон');
    if (address.trim().length < 6) return toast.error('Вкажи адресу');

   
    const missing = orderItems.find((it) => !it.product);
    if (missing) return toast.error('У кошику є товар без ID (онови сторінку або додай товар з каталогу знову)');

    try {
      await create.mutateAsync({
        customer: { fullName, email, phone, address },
        comment,
        items: orderItems,
        total: Number(total),
      });

      toast.success('Замовлення створено ✅');
      clear();
    } catch {
      
    }
  };

  return (
    <div className="container" style={{ maxWidth: 980 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr .9fr', gap: 14 }}>
        <div className="card cardPad">
          <h2 style={{ margin: 0, fontWeight: 900 }}>Оформлення замовлення</h2>
          <p className="hint">Заповни дані доставки та підтверди замовлення</p>

          <form onSubmit={submit}>
            <div className="field">
              <div className="label">ПІБ</div>
              <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>

            <div className="field">
              <div className="label">Email</div>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="field">
              <div className="label">Телефон</div>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380..." />
            </div>

            <div className="field">
              <div className="label">Адреса доставки</div>
              <input
                className="input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Місто, вулиця, будинок…"
              />
            </div>

            <div className="field">
              <div className="label">Коментар</div>
              <textarea
                className="textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Напр. домофон, під’їзд…"
              />
            </div>

            <button className="btn primary" disabled={create.isPending} style={{ width: '100%' }}>
              {create.isPending ? 'Створення…' : 'Підтвердити замовлення'}
            </button>
          </form>
        </div>

        <div className="card cardPad">
          <h3 style={{ margin: 0, fontWeight: 900 }}>Підсумок</h3>
          <div className="sep" />

          {items.length === 0 ? (
            <div className="hint">Кошик порожній</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((x) => (
                <div
                  key={x.productId || x._id || x.id}
                  className="cardPad"
                  style={{ border: '1px solid var(--line)', borderRadius: 16, background: 'rgba(255,255,255,.03)' }}
                >
                  <div style={{ fontWeight: 800 }}>{x.name}</div>
                  <div className="hint">
                    {(x.qty ?? 1)} × {formatUAH(calcDiscountPrice(x.price, x.discount || 0))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="sep" />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="hint">Сума</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{formatUAH(total)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
