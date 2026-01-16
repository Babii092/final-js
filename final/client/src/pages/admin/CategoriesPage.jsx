import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { useCategories, useCategoryMutations } from '../../hooks/useCategories';

const CategoriesPage = () => {
  const { data: categories = [], isLoading } = useCategories();
  const { create, update, remove } = useCategoryMutations();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [editId, setEditId] = useState(null);
  const editCategory = useMemo(() => categories.find((c) => String(c._id || c.id) === String(editId)), [categories, editId]);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const startEdit = (c) => {
    setEditId(c._id || c.id);
    setEditName(c.name || '');
    setEditDesc(c.description || '');
  };

  const stopEdit = () => {
    setEditId(null);
    setEditName('');
    setEditDesc('');
  };

  const onCreate = async () => {
    if (name.trim().length < 2) return;
    await create.mutateAsync({ name, description });
    setName('');
    setDescription('');
    setCreateOpen(false);
  };

  const onUpdate = async () => {
    if (!editId) return;
    await update.mutateAsync({ id: editId, payload: { name: editName, description: editDesc } });
    stopEdit();
  };

  return (
    <div className="card cardPad">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 18 }}>Категорії</div>
          <div className="hint">Мінімум 4-5 категорій (Інструменти, Фарби, Сантехніка, Електрика, Оздоблення)</div>
        </div>

        <button className="btn primary" onClick={() => setCreateOpen((v) => !v)} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <Plus size={18} /> Додати
        </button>
      </div>

      {createOpen && (
        <>
          <div className="sep" />
          <div className="row">
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="label">Назва</div>
              <input className="input" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Напр. Електрика" />
            </div>
            <div style={{ flex: 2, minWidth: 260 }}>
              <div className="label">Опис</div>
              <input className="input" value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Кабелі, розетки, автоматика…" />
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'end' }}>
              <button className="btn primary" onClick={onCreate} disabled={create.isPending}>Створити</button>
              <button className="btn" onClick={() => setCreateOpen(false)}>Скасувати</button>
            </div>
          </div>
        </>
      )}

      <div className="sep" />

      {isLoading ? (
        <div className="hint">Завантаження…</div>
      ) : categories.length === 0 ? (
        <div className="hint">Поки немає категорій</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {categories.map((c) => {
            const id = c._id || c.id;
            const isEdit = String(editId) === String(id);

            return (
              <div key={id} className="cardPad" style={{ border: '1px solid var(--line)', borderRadius: 16, background: 'rgba(255,255,255,.03)' }}>
                {!isEdit ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 900 }}>{c.name}</div>
                      <div className="hint">{c.description || '—'}</div>
                    </div>

                    <button className="btn" onClick={() => startEdit(c)} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                      <Pencil size={16} /> Редагувати
                    </button>
                    <button className="btn danger" onClick={() => remove.mutate(id)} disabled={remove.isPending} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                      <Trash2 size={16} /> Видалити
                    </button>
                  </div>
                ) : (
                  <div className="row" style={{ alignItems: 'end' }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div className="label">Назва</div>
                      <input className="input" value={editName} onChange={(e)=>setEditName(e.target.value)} />
                    </div>
                    <div style={{ flex: 2, minWidth: 260 }}>
                      <div className="label">Опис</div>
                      <input className="input" value={editDesc} onChange={(e)=>setEditDesc(e.target.value)} />
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button className="btn primary" onClick={onUpdate} disabled={update.isPending} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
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

      <div className="hint" style={{ marginTop: 12 }}>
        
      </div>
    </div>
  );
};

export default CategoriesPage;
