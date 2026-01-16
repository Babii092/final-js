import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { useProduct } from '../hooks/useProducts';
import { useCartStorage } from '../hooks/useCartStorage';
import { calcDiscountPrice, formatUAH, toNumber } from '../utils/money';

const ProductPage = () => {
  const { id } = useParams();
  const { data: product, isLoading } = useProduct(id);
  const { add } = useCartStorage();

  if (isLoading) return <div className="container"><div className="card cardPad">Завантаження…</div></div>;
  if (!product) return <div className="container"><div className="card cardPad">Товар не знайдено</div></div>;

  const finalPrice = calcDiscountPrice(product.price, product.discount || 0);
  const out = toNumber(product.stock, 0) === 0;

  return (
    <div className="container">
      <Link to="/" className="btn ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <ArrowLeft size={16} /> Назад до каталогу
      </Link>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr' }}>
          <div className="productImg" style={{ height: 360, borderRight: '1px solid var(--line)' }}>
            {product.image ? <img src={product.image} alt={product.name} /> : null}
          </div>

          <div className="cardPad">
            <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900 }}>{product.name}</div>
                <div className="hint">Stock: {product.stock ?? 0}</div>
              </div>

              {out ? <span className="badge out">Немає в наявності</span> : (product.discount ? <span className="badge sale">Знижка -{product.discount}%</span> : null)}
            </div>

            <div className="sep" />

            <div className="priceRow">
              <div className="price" style={{ fontSize: 22 }}>{formatUAH(finalPrice)}</div>
              {product.discount ? <div className="old">{formatUAH(product.price)}</div> : null}
            </div>

            <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
              {product.description || 'Опис відсутній.'}
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
              <button
                className="btn primary"
                disabled={out}
                onClick={() => add(product, 1)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
              >
                <ShoppingCart size={18} /> Додати в кошик
              </button>
              <Link className="btn" to="/checkout">Перейти до оформлення</Link>
            </div>

            <div className="hint" style={{ marginTop: 12 }}>
            
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
