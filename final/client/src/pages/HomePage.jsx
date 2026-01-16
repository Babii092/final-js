import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';
import { calcDiscountPrice, formatUAH, toNumber } from '../utils/money';

const PAGE_SIZE = 8;

const getProductCategoryId = (p) => {
 
  return String(
    p.categoryId?._id ??
      p.categoryId ??
      p.category?._id ??
      p.category ??
      ''
  );
};

const getProductCategoryName = (p, categoryMap) => {

  const fromProduct = p.category?.name || p.categoryId?.name;
  if (fromProduct) return fromProduct;

  const id = getProductCategoryId(p);
  return categoryMap.get(id)?.name || 'Категорія';
};

const HomePage = () => {
  const { data: categories = [], isLoading: catLoading } = useCategories();
  const { data: products = [], isLoading: prodLoading } = useProducts();

  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((c) => map.set(String(c._id || c.id), c));
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const min = minPrice === '' ? null : toNumber(minPrice, 0);
    const max = maxPrice === '' ? null : toNumber(maxPrice, 0);

    let list = [...products];

    
    if (query) {
      list = list.filter((p) => {
        const name = (p.name || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        return name.includes(query) || desc.includes(query);
      });
    }

  
    if (categoryId !== 'all') {
      list = list.filter((p) => getProductCategoryId(p) === String(categoryId));
    }

    
    if (min !== null) list = list.filter((p) => calcDiscountPrice(p.price, p.discount || 0) >= min);
    if (max !== null) list = list.filter((p) => calcDiscountPrice(p.price, p.discount || 0) <= max);

    
    list.sort((a, b) => {
      if (sort === 'price_asc') return calcDiscountPrice(a.price, a.discount) - calcDiscountPrice(b.price, b.discount);
      if (sort === 'price_desc') return calcDiscountPrice(b.price, b.discount) - calcDiscountPrice(a.price, a.discount);
      if (sort === 'name_asc') return (a.name || '').localeCompare(b.name || '');
      if (sort === 'name_desc') return (b.name || '').localeCompare(a.name || '');
      if (sort === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return list;
  }, [products, q, categoryId, minPrice, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(page, totalPages);

  const paged = useMemo(() => {
    const start = (pageSafe - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, pageSafe]);

  const resetFilters = () => {
    setQ('');
    setCategoryId('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
  };

  const loading = catLoading || prodLoading;

  return (
    <div className="container">
      <div className="card cardPad" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>BuildMart</div>
            <div className="hint">Будівельні матеріали: інструменти, фарби, сантехніка, електрика, оздоблення</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="card">
          <div className="cardPad">
            <div className="field" style={{ flex: 2, minWidth: 240 }}>
              <div className="label">Пошук</div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} />
                  <input
                    className="input"
                    style={{ paddingLeft: 34, width: '100%' }}
                    placeholder="Шукай по назві або опису…"
                    value={q}
                    onChange={(e) => { setQ(e.target.value); setPage(1); }}
                  />
                </div>
                <button className="btn" type="button" onClick={resetFilters}>Скинути</button>
              </div>
            </div>

            <div className="field" style={{ minWidth: 220 }}>
              <div className="label">Категорія</div>
              <select
                className="select"
                value={categoryId}
                onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
              >
                <option value="all">Всі</option>
                {categories.map((c) => (
                  <option key={c._id || c.id} value={String(c._id || c.id)}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="field" style={{ width: 140 }}>
              <div className="label">Ціна від</div>
              <input className="input" value={minPrice} onChange={(e)=>{setMinPrice(e.target.value);setPage(1)}} placeholder="0" />
            </div>

            <div className="field" style={{ width: 140 }}>
              <div className="label">Ціна до</div>
              <input className="input" value={maxPrice} onChange={(e)=>{setMaxPrice(e.target.value);setPage(1)}} placeholder="99999" />
            </div>

            <div className="field" style={{ minWidth: 220 }}>
              <div className="label">Сортування</div>
              <select className="select" value={sort} onChange={(e)=>{setSort(e.target.value);setPage(1)}}>
                <option value="newest">Новіші спочатку</option>
                <option value="oldest">Старіші спочатку</option>
                <option value="price_asc">Ціна ↑</option>
                <option value="price_desc">Ціна ↓</option>
                <option value="name_asc">Назва A-Z</option>
                <option value="name_desc">Назва Z-A</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="hint" style={{ marginBottom: 10 }}>
        Знайдено: <b>{filtered.length}</b>
      </div>

      {loading ? (
        <div className="card cardPad">Завантаження товарів…</div>
      ) : (
        <>
          <div className="grid">
            {paged.map((p) => {
              const finalPrice = calcDiscountPrice(p.price, p.discount || 0);
              const out = toNumber(p.stock, 0) === 0;
              const catName = getProductCategoryName(p, categoryMap);

              return (
                <Link key={p._id || p.id} to={`/products/${p._id || p.id}`} className="card productCard">
                  <div className="productImg">
                    {p.image ? <img src={p.image} alt={p.name} /> : null}
                  </div>
                  <div className="productBody">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'start' }}>
                      <h3 className="productTitle" style={{ fontSize: 16 }}>{p.name}</h3>
                      {out ? <span className="badge out">Немає</span> : (p.discount ? <span className="badge sale">-{p.discount}%</span> : null)}
                    </div>

                    <div className="productMeta">
                      <span>{catName}</span>
                      <span>Stock: {p.stock ?? 0}</span>
                    </div>

                    <div className="priceRow">
                      <span className="price">{formatUAH(finalPrice)}</span>
                      {p.discount ? <span className="old">{formatUAH(p.price)}</span> : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="pagination">
            <button className="pageBtn" disabled={pageSafe === 1} onClick={() => setPage((x) => x - 1)}>‹</button>
            {Array.from({ length: totalPages }).slice(0, 10).map((_, i) => {
              const n = i + 1;
              return (
                <button
                  key={n}
                  className={`pageBtn ${n === pageSafe ? 'active' : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              );
            })}
            <button className="pageBtn" disabled={pageSafe === totalPages} onClick={() => setPage((x) => x + 1)}>›</button>
          </div>
        </>
      )}
    </div>
  );
};

export default HomePage;
