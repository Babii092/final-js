import { useMemo, useState } from 'react';
import { useOrders, useOrderMutations } from '../../hooks/useOrders';

const STATUS_OPTIONS = [
  { value: 'new', label: 'Нове' },
  { value: 'confirmed', label: 'Підтверджено' },
  { value: 'assembled', label: 'Зібрано' },
  { value: 'shipped', label: 'Відправлено' },
  { value: 'delivered', label: 'Доставлено' },
  { value: 'cancelled', label: 'Скасовано' },
];

const codeToLabel = (code) => STATUS_OPTIONS.find((s) => s.value === code)?.label || 'Нове';


const normalizeStatus = (status) => {
  const s = String(status || '').toLowerCase();

  if (s === 'new' || status === 'Нове') return 'new';
  if (s === 'confirmed' || status === 'Підтверджено') return 'confirmed';
  if (s === 'assembled' || status === 'Зібрано') return 'assembled';
  if (s === 'shipped' || status === 'Відправлено') return 'shipped';
  if (s === 'delivered' || status === 'Доставлено') return 'delivered';
  if (s === 'cancelled' || status === 'Скасовано') return 'cancelled';

  return 'new';
};

const OrdersPage = () => {
  const { data: orders = [], isLoading } = useOrders(true);
  const { updateStatus } = useOrderMutations();

  const [statusFilter, setStatusFilter] = useState('all'); 
  const [mode, setMode] = useState('all'); 

  const filtered = useMemo(() => {
    let list = [...orders].map((o) => ({
      ...o,
      status: normalizeStatus(o.status),
    }));

    if (statusFilter !== 'all') list = list.filter((o) => normalizeStatus(o.status) === statusFilter);

    if (mode === 'active') list = list.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');
    if (mode === 'done') list = list.filter((o) => o.status === 'delivered' || o.status === 'cancelled');

    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list;
  }, [orders, statusFilter, mode]);

  return (
    <div className="card cardPad">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 18 }}>Замовлення</div>
          <div className="hint">Фільтрація + зміна статусу</div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Всі статуси</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select className="select" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="all">Всі</option>
            <option value="active">Тільки активні</option>
            <option value="done">Тільки завершені</option>
          </select>
        </div>
      </div>

      <div className="sep" />

      {isLoading ? (
        <div className="hint">Завантаження…</div>
      ) : filtered.length === 0 ? (
        <div className="hint">Немає замовлень</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((o) => {
            const id = o._id || o.id;
            const customer = o.customer || o.user || {};
            const items = o.items || [];

            return (
              <div key={id} className="card cardPad" style={{ background: 'rgba(255,255,255,.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 900 }}>
                      #{String(id).slice(-6)} • {new Date(o.createdAt || Date.now()).toLocaleString('uk-UA')}
                    </div>
                    <div className="hint">
                      {customer.fullName || '—'} • {customer.email || '—'} • {customer.phone || '—'}
                    </div>
                    <div className="hint">{customer.address || ''}</div>

                    <div className="hint" style={{ marginTop: 6 }}>
                      Статус: <b>{codeToLabel(o.status)}</b>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  
                    <span className="badge">Сума: {o.totalAmount ?? o.total ?? o.sum ?? '—'}</span>

                    <select
                      className="select"
                      value={normalizeStatus(o.status)}
                      onChange={(e) => updateStatus.mutate({ id, status: e.target.value })}
                      disabled={updateStatus.isPending}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {o.comment ? <div className="hint" style={{ marginTop: 10 }}>Коментар: {o.comment}</div> : null}

                <div className="sep" />

              
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {items.map((it, idx) => {
                    const productName =
                      it.product?.name ||
                      it.productName ||
                      it.name ||
                      (typeof it.product === 'string' ? it.product : null) ||
                      it.productId ||
                      '—';

                    const qty = it.quantity ?? it.qty ?? 1;
                    const price = it.price ?? null;

                    return (
                      <div key={it._id || idx} className="hint">
                        • {productName} — {qty} шт.{price !== null ? ` (ціна: ${price})` : ''}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
