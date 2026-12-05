import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Package, RefreshCw } from 'lucide-react';
import api from '../../services/api';

const STATUS_META = {
  pending: { label: 'Chờ xác nhận', cls: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Xác nhận & Đóng hàng', cls: 'bg-indigo-100 text-indigo-800' },
  shipping: { label: 'Đang giao', cls: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Hoàn tất', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Đã hủy', cls: 'bg-rose-100 text-rose-800' },
};

const ALLOWED_TRANSITIONS = {
  pending: ['pending', 'confirmed', 'cancelled'],
  confirmed: ['confirmed', 'shipping', 'cancelled'],
  shipping: ['shipping', 'completed', 'cancelled'],
  completed: ['completed'],
  cancelled: ['cancelled'],
};

const PAYMENT_METHOD_LABELS = {
  COD: 'COD',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng',
};

const formatPrice = (value) => `${Number(value || 0).toLocaleString('vi-VN')}đ`;

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const AdminOrdersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status') || '';
  const statusFilter = Object.prototype.hasOwnProperty.call(STATUS_META, rawStatus)
    ? rawStatus
    : '';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const requestIdRef = useRef(0);

  const handleFilterChange = (nextStatus) => {
    const next = new URLSearchParams(searchParams);
    if (nextStatus) next.set('status', nextStatus);
    else next.delete('status');
    setSearchParams(next);
  };

  const fetchOrders = useCallback(
    async ({ silent = false } = {}) => {
      const reqId = ++requestIdRef.current;
      if (!silent) {
        setLoading(true);
        setError('');
      }
      try {
        const { data } = await api.get('/orders', {
          params: statusFilter ? { status: statusFilter } : {},
        });
        if (reqId === requestIdRef.current) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (reqId === requestIdRef.current && !silent) {
          setError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng.');
        }
      } finally {
        if (reqId === requestIdRef.current && !silent) {
          setLoading(false);
        }
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (order, nextStatus) => {
    const currentStatus = order.status;
    const allowed = ALLOWED_TRANSITIONS[currentStatus] || [currentStatus];
    if (
      updatingId === order._id ||
      currentStatus === 'completed' ||
      currentStatus === 'cancelled' ||
      nextStatus === currentStatus ||
      !allowed.includes(nextStatus)
    ) {
      return;
    }

    if (
      nextStatus === 'cancelled' &&
      !window.confirm('Xác nhận hủy đơn hàng này? Tồn kho sách sẽ được hoàn lại.')
    ) {
      return;
    }

    setUpdatingId(order._id);
    try {
      await api.patch(`/orders/${order._id}/status`, { status: nextStatus });
      await fetchOrders({ silent: true });
    } catch (err) {
      alert(err.response?.data?.message || 'Cập nhật trạng thái thất bại');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Quản lý Đơn hàng</h1>

        <div className="flex items-center gap-2">
          <label htmlFor="order-status-filter" className="text-xs font-semibold text-slate-600">
            Lọc trạng thái:
          </label>
          <select
            id="order-status-filter"
            value={statusFilter}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Xác nhận &amp; Đóng hàng</option>
            <option value="shipping">Đang giao</option>
            <option value="completed">Hoàn tất</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#8f191a]" />
          <p className="mt-3 text-sm text-slate-500">Đang tải danh sách đơn hàng...</p>
        </div>
      ) : error ? (
        <div className="rounded-md border border-rose-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#d70018]" />
          <p className="mt-3 text-sm font-medium text-[#222222]">{error}</p>
          <button
            type="button"
            onClick={() => fetchOrders()}
            className="mt-4 inline-flex items-center gap-2 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Thử lại
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-[#222222]">
            {statusFilter
              ? `Không có đơn hàng nào ở trạng thái "${STATUS_META[statusFilter]?.label || statusFilter}".`
              : 'Chưa có đơn hàng nào.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Mã đơn &amp; ngày đặt</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Cập nhật trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const st = STATUS_META[order.status] || {
                  label: order.status || 'Chờ xác nhận',
                  cls: 'bg-slate-100 text-slate-700',
                };
                const allowedOptions = ALLOWED_TRANSITIONS[order.status] || [order.status];
                const isLocked = order.status === 'completed' || order.status === 'cancelled';
                const isUpdating = updatingId === order._id;
                const paymentLabel =
                  PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod || 'COD';

                return (
                  <tr key={order._id} className="align-top hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="font-bold text-[#222222]">
                        #{String(order._id || '').slice(-8).toUpperCase()}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                    </td>

                    <td className="min-w-[200px] px-4 py-3">
                      <p className="font-semibold text-[#222222]">
                        {order.shippingAddress?.fullName || '—'}
                      </p>
                      {order.shippingAddress?.phone && (
                        <p className="mt-0.5 text-xs text-slate-600">
                          SĐT: {order.shippingAddress.phone}
                        </p>
                      )}
                      {order.user?.email && (
                        <p className="mt-0.5 text-xs text-slate-500">{order.user.email}</p>
                      )}
                      {order.shippingAddress?.address && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {order.shippingAddress.address}
                        </p>
                      )}
                    </td>

                    <td className="min-w-[220px] px-4 py-3">
                      <ul className="space-y-1 text-xs text-[#222222]">
                        {(order.items || []).map((item, idx) => (
                          <li key={idx} className="leading-snug">
                            <span className="font-medium">{item.title}</span>{' '}
                            <span className="text-slate-500">× {item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-1.5 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {paymentLabel}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 font-bold text-[#d70018]">
                      {formatPrice(order.totalPrice)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <select
                        aria-label={`Trạng thái đơn ${String(order._id || '').slice(-8).toUpperCase()}`}
                        value={order.status}
                        disabled={isLocked || isUpdating}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#222222] focus:border-[#8f191a] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                      >
                        {allowedOptions.map((statusKey) => (
                          <option key={statusKey} value={statusKey}>
                            {STATUS_META[statusKey]?.label || statusKey}
                          </option>
                        ))}
                      </select>
                      {isUpdating && (
                        <p className="mt-1 text-[11px] text-slate-500">Đang cập nhật...</p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
