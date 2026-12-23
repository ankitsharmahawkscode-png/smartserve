import { useState } from 'react';
import api from '../../api/client.js';
import useFetch from '../../hooks/useFetch.js';
import useAction from '../../hooks/useAction.js';
import useDebounced from '../../hooks/useDebounced.js';
import { Button, StatusBadge } from '../../components/ui.jsx';
import Input, { Alert } from '../../components/Input.jsx';
import { Select, Textarea } from '../../components/Fields.jsx';
import Modal from '../../components/Modal.jsx';
import { EmptyState, ErrorState, Spinner } from '../../components/States.jsx';
import { inr } from '../../utils/format.js';

const STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
const CAN_CANCEL = ['Processing', 'Shipped'];

const fmtDateTime = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' });
};

// ---------- small icons ----------
const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    {children}
  </svg>
);
const CheckIcon = () => (
  <Icon><path d="M20 6 9 17l-5-5" /></Icon>
);
const XIcon = () => (
  <Icon><path d="M18 6 6 18" /><path d="M6 6l12 12" /></Icon>
);
const TruckIcon = () => (
  <Icon><path d="M1 3h15v13H1z" /><path d="M16 8h4l3 3v5h-7V8z" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></Icon>
);

const actionBtn =
  'inline-flex h-8 w-9 items-center justify-center rounded text-white transition-opacity hover:opacity-85 disabled:opacity-50';

function CancelModal({ order, onClose, onDone }) {
  const [reason, setReason] = useState('');
  const { busy, error, run } = useAction();
  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => api.patch(`/admin/orders/${order._id}/status`, { orderStatus: 'Cancelled' }))) {
      onDone('Order cancelled');
    }
  };
  return (
    <Modal title={`Cancel order #${order._id.slice(-6).toUpperCase()}?`} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <Textarea label="Reason (shown in the audit log)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>Keep order</Button>
          <Button type="submit" disabled={busy || reason.trim().length < 3}>{busy ? 'Cancelling...' : 'Cancel order'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminOrders() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const term = useDebounced(q.trim());
  const { data, loading, error, reload } = useFetch('/admin/orders', {
    page,
    status: status || undefined,
    q: term || undefined,
  });
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');
  const action = useAction();

  const done = (msg) => { setDialog(null); setNotice(msg); reload(); };
  const reset = (fn) => (e) => { fn(e.target.value); setPage(1); };

  const items = data?.items || [];

  // Paging numbers (server-side) — same as bookings page
  const perPage = data?.perPage ?? data?.limit ?? 20;
  const total = data?.total ?? data?.totalItems ?? data?.count ?? items.length;
  const totalPages = Math.max(1, data?.totalPages ?? data?.pages ?? Math.ceil(total / perPage));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * perPage;

  const pageNumbers = [];
  const from = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const to = Math.min(totalPages, from + 4);
  for (let i = from; i <= to; i++) pageNumbers.push(i);

  const updateStatus = async (o, orderStatus) => {
    if (await action.run(() => api.patch(`/admin/orders/${o._id}/status`, { orderStatus }))) {
      setNotice(`Order marked as ${orderStatus}`);
      reload();
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {notice && (
        <div role="status" className="mb-4 rounded-[10px] bg-brand-tint p-3 font-semibold text-brand-dark">
          {notice}
        </div>
      )}
      {action.error && <div className="mb-4"><Alert>{action.error}</Alert></div>}

      <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-6 shadow">
        {/* Header */}
        <h1 className="mb-5 text-center text-2xl sm:text-3xl font-extrabold text-[#d97706]">
          Shop Orders
        </h1>

        {/* Filters */}
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <Select label="Status" value={status} onChange={reset(setStatus)}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Input label="Order / Customer" value={q} onChange={reset(setQ)} placeholder="Order ID, name, phone" />
        </div>

        {loading && <Spinner />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && items.length === 0 && (
          <EmptyState title="No orders match">Change the filters to see more.</EmptyState>
        )}

        {data && items.length > 0 && (
          <>
            <div className="overflow-x-auto rounded border border-gray-300">
              <table className="w-full min-w-[1100px] border-collapse text-left text-[13px] text-gray-600">
                <thead>
                  <tr className="border-b border-gray-300 text-gray-800">
                    {['S.No', 'Order', 'Customer', 'Items', 'Created Date', 'Payment', 'Amount', 'Status', 'Action'].map((h) => (
                      <th key={h} className="border-r border-gray-200 px-3 py-3 font-bold last:border-r-0">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((o, i) => (
                    <tr
                      key={o._id}
                      className="border-b border-gray-200 even:bg-white odd:bg-[#f3f7fa] last:border-b-0"
                    >
                      <td className="border-r border-gray-200 px-3 py-3 align-top">{startIdx + i + 1}</td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top whitespace-nowrap font-semibold text-gray-800">
                        #{o._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top">
                        {o.shippingAddress?.name || o.user?.name || '—'}
                        <span className="block text-gray-500">
                          {o.shippingAddress?.phone || o.user?.phone || ''}
                        </span>
                      </td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top">
                        {o.items?.map((it, idx) => (
                          <span key={idx} className="block text-gray-700">
                            {it.name} × {it.quantity}
                          </span>
                        ))}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top whitespace-nowrap">
                        {fmtDateTime(o.createdAt)}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top whitespace-nowrap">
                        <span className={o.paymentStatus === 'Paid' ? 'text-green-600 font-semibold' : 'text-yellow-600 font-semibold'}>
                          {o.paymentMethod} · {o.paymentStatus}
                        </span>
                      </td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top whitespace-nowrap font-semibold">
                        {inr(o.totalAmount)}
                      </td>
                      <td className="border-r border-gray-200 px-3 py-3 align-top">
                        <StatusBadge status={o.orderStatus} />
                      </td>
                      <td className="px-3 py-3 align-top">
                        <div className="flex gap-1.5">
                          {o.orderStatus === 'Processing' && (
                            <button
                              type="button"
                              disabled={action.busy}
                              onClick={() => updateStatus(o, 'Shipped')}
                              title="Mark as Shipped"
                              aria-label="Mark as Shipped"
                              className={`${actionBtn} bg-[#5bc0a5]`}
                            >
                              <TruckIcon />
                            </button>
                          )}
                          {o.orderStatus === 'Shipped' && (
                            <button
                              type="button"
                              disabled={action.busy}
                              onClick={() => updateStatus(o, 'Delivered')}
                              title="Mark as Delivered"
                              aria-label="Mark as Delivered"
                              className={`${actionBtn} bg-cyan-400`}
                            >
                              <CheckIcon />
                            </button>
                          )}
                          {CAN_CANCEL.includes(o.orderStatus) && (
                            <button
                              type="button"
                              onClick={() => setDialog({ type: 'cancel', o })}
                              title="Cancel order"
                              aria-label="Cancel order"
                              className={`${actionBtn} bg-red-500`}
                            >
                              <XIcon />
                            </button>
                          )}
                          {!['Processing', 'Shipped', ...CAN_CANCEL].includes(o.orderStatus) && (
                            <span className="text-gray-400">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer: count + pagination */}
            <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-teal-600 underline">
                Showing {startIdx + 1} to {startIdx + items.length} of {total} entries
              </p>

              <div className="flex items-center gap-1 text-sm">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="rounded bg-gray-500 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`min-w-[36px] rounded px-3 py-2 font-medium ${
                      n === currentPage ? 'bg-teal-600 text-white' : 'text-teal-700 hover:bg-gray-100'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded bg-gray-500 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {dialog?.type === 'cancel' && <CancelModal order={dialog.o} onClose={() => setDialog(null)} onDone={done} />}
    </div>
  );
}