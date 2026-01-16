import { X, Trash2, Minus, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartUI } from '../context/CartContext';
import { useCartStorage } from '../hooks/useCartStorage';
import { formatUAH, calcDiscountPrice } from '../utils/money';

const CartSidebar = () => {
  const { isCartOpen, closeCart } = useCartUI();
  const { items, inc, dec, remove, clear, total } = useCartStorage();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <>
      <div className="drawerOverlay" onClick={closeCart} />
      <aside className="drawer">
        <div className="drawerHeader">
          <div>
            <div className="drawerTitle">Кошик</div>
            <div className="hint">{items.length} товар(и)</div>
          </div>
          <button className="iconBtn" onClick={closeCart} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="sep" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflow: 'auto', paddingRight: 4 }}>
          {items.length === 0 ? (
            <div className="card cardPad">
              <div style={{ fontWeight: 800 }}>Кошик порожній</div>
              <div className="hint">Додай товари з каталогу</div>
              <div style={{ marginTop: 10 }}>
              <button
  className="btn primary"
  onClick={() => {
    closeCart();
    navigate('/');
  }}
>
  До каталогу
</button>

              </div>
            </div>
          ) : (
            items.map((x) => (
              <div key={x.productId} className="cartItem">
                <div className="cartThumb">
                  <img src={x.image} alt={x.name} onError={(e)=>{e.currentTarget.style.display='none'}} />
                </div>

                <div className="cartInfo">
                  <p className="cartName">{x.name}</p>
                  <p className="cartSmall">
                    {formatUAH(calcDiscountPrice(x.price, x.discount || 0))} • stock: {x.stock ?? 0}
                  </p>

                  <div className="qtyRow">
                    <button className="qtyBtn" onClick={() => dec(x.productId)}><Minus size={16} /></button>
                    <div style={{ minWidth: 26, textAlign: 'center', fontWeight: 800 }}>{x.qty}</div>
                    <button className="qtyBtn" onClick={() => inc(x.productId)}><Plus size={16} /></button>

                    <button className="qtyBtn" onClick={() => remove(x.productId)} style={{ marginLeft: 'auto' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="totalBar">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="hint">Сума</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{formatUAH(total)}</div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn ghost" onClick={clear} disabled={items.length === 0}>Очистити</button>
            <button
              className="btn primary"
              disabled={items.length === 0}
              onClick={() => {
                closeCart();
                navigate('/checkout');
              }}
              style={{ flex: 1 }}
            >
              Оформити
            </button>
          </div>

          <div className="hint">
            Або повернись в <Link to="/" onClick={closeCart} style={{ color: 'var(--accent)' }}>каталог</Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default CartSidebar;
