import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { useCategories } from '../../hooks/useCategories';
import { useProducts, useProductMutations } from '../../hooks/useProducts';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  discount: '0',
  stock: '',
  image: '',
  categoryId: '',
};

const getId = (v) => String(v?._id ?? v?.id ?? v ?? '');

const getProductCategoryId = (p) => {
 
  return (
    getId(p?.category?._id ?? p?.category) ||
    getId(p?.categoryId) ||
    ''
  );
};

const ProductsPage = () => {
  const { data: categories = [] } = useCategories();
  const { data: products = [], isLoading } = useProducts();
  const { create, update, remove } = useProductMutations();

  const [filterCategory, setFilterCategory] = useState('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    if (filterCategory === 'all') return products;
    return products.filter((p) => getProductCategoryId(p) === String(filterCategory));
  }, [products, filterCategory]);

  const setF = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const setEF = (k, v) => setEditForm((p) => ({ ...p, [k]: v }));

  const startEdit = (p) => {
    const id = p._id || p.id;

    setEditId(id);
    setEditForm({
      name: p.name || '',
      description: p.description || '',
      price: String(p.price ?? ''),
      discount: String(p.discount ?? 0),
      stock: String(p.stock ?? ''),
      image: p.image || '',
      categoryId: getProductCategoryId(p), 
    });
  };

  const stopEdit = () => {
    setEditId(null);
    setEditForm(emptyForm);
  };

  const validate = (payload) => {
    if (!payload.name?.trim()) return 'Вкажи назву';
    if (payload.price === '' || Number(payload.price) < 0) return 'Некоректна ціна';
    if (Number(payload.discount) < 0 || Number(payload.discount) > 100) return 'Знижка 0-100';
    if (payload.stock === '' || Number(payload.stock) < 0) return 'Некоректний склад';
    if (!payload.categoryId) return 'Обери категорію';
    return null;
  };

  const buildPayload = (f) => {
  
    const payload = {
      name: f.name,
      description: f.description,
      price: Number(f.price),
      discount: Number(f.discount || 0),
      stock: Number(f.stock),
      image: f.image,
      category: f.categoryId,   
      categoryId: f.categoryId, 
    };
    return payload;
  };

  const onCreate = async () => {
    const err = validate(form);
    if (err) return alert(err);

    await create.mutateAsync(buildPayload(form));

    setForm(emptyForm);
    setCreateOpen(false);
  };

  const onUpdate = async () => {
    const err = validate(editForm);
    if (err) return alert(err);

    await update.mutateAsync({
      id: editId,
      payload: buildPayload(editForm),
    });

    stopEdit();
  };

  return (
    <div className="card cardPad">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 18 }}>Товари</div>
          <div className="hint">CRUD товарів + фільтр по категорії в адмінці</div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select className="select" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="all">Всі категорії</option>
            {categories.map((c) => (
              <option key={c._id || c.id} value={getId(c)}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            className="btn primary"
            onClick={() => setCreateOpen((v) => !v)}
            style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}
          >
            <Plus size={18} /> Додати товар
          </button>
        </div>
      </div>

      {createOpen && (
        <>
          <div className="sep" />
          <div className="card cardPad" style={{ background: 'rgba(255,255,255,.03)' }}>
            <div className="row">
              <div style={{ flex: 1, minWidth: 220 }}>
                <div className="label">Назва</div>
                <input className="input" value={form.name} onChange={(e) => setF('name', e.target.value)} />
              </div>
              <div style={{ flex: 2, minWidth: 260 }}>
                <div className="label">Опис</div>
                <input className="input" value={form.description} onChange={(e) => setF('description', e.target.value)} />
              </div>
              <div style={{ width: 140 }}>
                <div className="label">Ціна</div>
                <input className="input" value={form.price} onChange={(e) => setF('price', e.target.value)} />
              </div>
              <div style={{ width: 120 }}>
                <div className="label">Знижка %</div>
                <input className="input" value={form.discount} onChange={(e) => setF('discount', e.target.value)} />
              </div>
              <div style={{ width: 140 }}>
                <div className="label">Склад</div>
                <input className="input" value={form.stock} onChange={(e) => setF('stock', e.target.value)} />
              </div>
              <div style={{ flex: 1, minWidth: 240 }}>
                <div className="label">URL зображення</div>
                <input className="input" value={form.image} onChange={(e) => setF('image', e.target.value)} />
              </div>
              <div style={{ width: 220 }}>
                <div className="label">Категорія</div>
                <select className="select" value={form.categoryId} onChange={(e) => setF('categoryId', e.target.value)}>
                  <option value="">Обери…</option>
                  {categories.map((c) => (
                    <option key={c._id || c.id} value={getId(c)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'end' }}>
                <button className="btn primary" onClick={onCreate} disabled={create.isPending}>
                  Створити
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setCreateOpen(false);
                    setForm(emptyForm);
                  }}
                >
                  Скасувати
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="sep" />

      {isLoading ? (
        <div className="hint">Завантаження…</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((p) => {
            const id = p._id || p.id;
            const isEdit = String(editId) === String(id);

            return (
              <div key={id} className="card cardPad" style={{ background: 'rgba(255,255,255,.03)' }}>
                {!isEdit ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 260 }}>
                      <div style={{ fontWeight: 900 }}>{p.name}</div>
                      <div className="hint">{p.description || '—'}</div>
                    </div>

                    <span className="badge">Ціна: {p.price}</span>
                    <span className="badge">Знижка: {p.discount || 0}%</span>
                    <span className="badge">Stock: {p.stock ?? 0}</span>

                    <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
                      <button
                        className="btn"
                        onClick={() => startEdit(p)}
                        style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}
                      >
                        <Pencil size={16} /> Редагувати
                      </button>
                      <button
                        className="btn danger"
                        onClick={() => remove.mutate(id)}
                        disabled={remove.isPending}
                        style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}
                      >
                        <Trash2 size={16} /> Видалити
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="row" style={{ alignItems: 'end' }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div className="label">Назва</div>
                      <input className="input" value={editForm.name} onChange={(e) => setEF('name', e.target.value)} />
                    </div>
                    <div style={{ flex: 2, minWidth: 260 }}>
                      <div className="label">Опис</div>
                      <input className="input" value={editForm.description} onChange={(e) => setEF('description', e.target.value)} />
                    </div>
                    <div style={{ width: 140 }}>
                      <div className="label">Ціна</div>
                      <input className="input" value={editForm.price} onChange={(e) => setEF('price', e.target.value)} />
                    </div>
                    <div style={{ width: 120 }}>
                      <div className="label">Знижка %</div>
                      <input className="input" value={editForm.discount} onChange={(e) => setEF('discount', e.target.value)} />
                    </div>
                    <div style={{ width: 140 }}>
                      <div className="label">Склад</div>
                      <input className="input" value={editForm.stock} onChange={(e) => setEF('stock', e.target.value)} />
                    </div>
                    <div style={{ flex: 1, minWidth: 240 }}>
                      <div className="label">URL зображення</div>
                      <input className="input" value={editForm.image} onChange={(e) => setEF('image', e.target.value)} />
                    </div>
                    <div style={{ width: 220 }}>
                      <div className="label">Категорія</div>
                      <select className="select" value={editForm.categoryId} onChange={(e) => setEF('categoryId', e.target.value)}>
                        <option value="">Обери…</option>
                        {categories.map((c) => (
                          <option key={c._id || c.id} value={getId(c)}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <button
                        className="btn primary"
                        onClick={onUpdate}
                        disabled={update.isPending}
                        style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}
                      >
                        <Save size={16} /> Зберегти
                      </button>
                      <button className="btn" onClick={stopEdit} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                        <X size={16} /> Відміна
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
