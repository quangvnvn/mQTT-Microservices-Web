import { useCallback, useEffect, useState } from 'react';
import api from '../api';
import AdminNav from '../components/AdminNav.jsx';
import Pagination from '../components/Pagination.jsx';
import { formatDate, formatPrice } from '../utils/format.js';

const PAGE_SIZE = 20;
const STATUSES = ['PENDING', 'PAID', 'PAYMENT_FAILED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const LABEL = {
  PENDING: 'Pending', PAID: 'Paid', PAYMENT_FAILED: 'Payment failed',
  CANCELLED: 'Cancelled', SHIPPED: 'Shipped', DELIVERED: 'Delivered',
};
const CANCELLABLE = ['PENDING', 'PAYMENT_FAILED', 'PAID'];
// The one forward step an admin can take from each status (order-service allows only these)
const NEXT = { PAID: { status: 'SHIPPED', label: 'Mark shipped' }, SHIPPED: { status: 'DELIVERED', label: 'Mark delivered' } };

export default function AdminOrders() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      setResult(await api.listAllOrders({ status: status || undefined, page, limit: PAGE_SIZE }));
    } catch (e) { setError(e.message); }
  }, [status, page]);

  useEffect(() => { load(); }, [load]);

  const run = async (order, action, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusyId(order.id);
    setError('');
    try {
      await action();
      await load();
    } catch (e) { setError(e.message); }
    setBusyId(null);
  };

  return (
    <div className="admin">
      <AdminNav />
      <div className="admin-head">
        <h1>Manage orders</h1>
      </div>

      <div className="filters">
        <label className="filter">Status
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="state error">{error}</p>}
      {!result && !error && <p className="state">Loading orders…</p>}
      {result && result.items.length === 0 && <p className="state">No orders found.</p>}

      {result && result.items.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Placed</th><th>Customer</th><th className="num">Items</th><th className="num">Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {result.items.map((o) => {
                const busy = busyId === o.id;
                const next = NEXT[o.status];
                const open = openId === o.id;
                const itemCount = (o.items ?? []).reduce((n, i) => n + i.quantity, 0);
                return [
                  <tr key={o.id}>
                    <td>
                      <button className="linkbtn" onClick={() => setOpenId(open ? null : o.id)} aria-expanded={open}>
                        #{o.id.slice(0, 8)}
                      </button>
                    </td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td><b>{o.shippingName}</b><br /><small>{o.shippingPhone}</small></td>
                    <td className="num">{itemCount}</td>
                    <td className="num">{formatPrice(o.totalAmount)}</td>
                    <td><span className={`badge badge-${o.status}`}>{LABEL[o.status] || o.status}</span></td>
                    <td className="row-actions">
                      {next && (
                        <button className="linkbtn" disabled={busy} onClick={() => run(o, () => api.updateOrderStatus(o.id, next.status))}>
                          {next.label}
                        </button>
                      )}
                      {CANCELLABLE.includes(o.status) && (
                        <button
                          className="linkbtn danger"
                          disabled={busy}
                          onClick={() => run(o, () => api.cancelOrder(o.id),
                            o.status === 'PAID'
                              ? `Cancel order #${o.id.slice(0, 8)}? The payment will be refunded.`
                              : `Cancel order #${o.id.slice(0, 8)}?`)}
                        >
                          Cancel
                        </button>
                      )}
                      {busy && <small>Working…</small>}
                    </td>
                  </tr>,
                  open && (
                    <tr key={`${o.id}-details`} className="order-details">
                      <td colSpan={7}>
                        <p><b>Ship to:</b> {o.shippingName}, {o.shippingPhone}, {o.shippingAddress}</p>
                        <p><b>Customer ID:</b> <code>{o.userId}</code>{o.paymentId && <> · <b>Payment ID:</b> <code>{o.paymentId}</code></>}</p>
                        <ul>
                          {(o.items ?? []).map((i) => (
                            <li key={i.id}>{i.quantity} × {i.productName} at {formatPrice(i.unitPrice)}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
      )}

      {result && <Pagination {...result.pagination} onPage={setPage} />}
    </div>
  );
}
