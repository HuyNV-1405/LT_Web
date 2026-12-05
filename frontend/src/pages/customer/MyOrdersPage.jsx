import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CreditCard,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  User,
} from 'lucide-react';
import api from '../../services/api';

const STATUS_LABELS = {
  pending: { label: 'Chờ xác nhận', cls: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Xác nhận & Đóng hàng', cls: 'bg-indigo-100 text-indigo-800' },
  shipping: { label: 'Đang giao', cls: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Hoàn tất', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Đã hủy', cls: 'bg-rose-100 text-rose-800' },
};

const PAYMENT_METHOD_LABELS = {
  COD: 'COD',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng',
};

const FALLBACK_IMAGE = 'https://placehold.co/80x100/f8fafc/8f191a?text=PB';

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

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.message || 'Không thể tải danh sách đơn hàng.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancel = async (orderId) => {
    if (cancellingId) return;
    if (!window.confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;

    setCancellingId(orderId);
    try {
      const { data } = await api.patch(`/orders/${orderId}/cancel`);
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? data?.order || { ...order, status: 'cancelled' } : order
        )
      );
      await fetchOrders({ silent: true });
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể hủy đơn hàng');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold uppercase text-[#8f191a] sm:text-2xl">
            Đơn hàng của tôi
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Theo dõi trạng thái và chi tiết các đơn hàng bạn đã đặt tại PTIT Books
          </p>
        </div>
        <Link
          to="/books"
          className="inline-flex items-center gap-2 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
        >
          <ShoppingBag className="h-4 w-4" />
          Tiếp tục mua sắm
        </Link>
      </div>

      {loading ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#8f191a]" />
          <p className="mt-3 text-sm text-slate-500">Đang tải đơn hàng...</p>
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
          <h2 className="mt-3 text-base font-bold text-[#222222]">Bạn chưa có đơn hàng nào</h2>
          <p className="mt-1 text-sm text-slate-500">
            Hãy chọn những cuốn sách yêu thích và đặt đơn hàng đầu tiên ngay hôm nay.
          </p>
          <Link
            to="/books"
            className="mt-5 inline-flex items-center gap-2 rounded bg-[#8f191a] px-5 py-2.5 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
          >
            <ShoppingBag className="h-4 w-4" />
            Khám phá sách ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = STATUS_LABELS[order.status] || {
              label: order.status || 'Chờ xác nhận',
              cls: 'bg-slate-100 text-slate-700',
            };
            const isCancelling = cancellingId === order._id;
            const paymentLabel =
              PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod || 'COD';

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-md border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="font-bold text-[#222222]">
                      Mã đơn: #{String(order._id || '').slice(-8).toUpperCase()}
                    </span>
                    <span className="text-xs text-slate-500">
                      Ngày đặt: {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>
                    {st.label}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 px-5">
                  {(order.items || []).map((item, idx) => {
                    const bookId = typeof item.book === 'object' ? item.book?._id : item.book;
                    const subtotal = Number(item.price || 0) * Number(item.quantity || 0);

                    return (
                      <div
                        key={bookId ? `${bookId}-${idx}` : idx}
                        className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image || FALLBACK_IMAGE}
                            alt={item.title}
                            onError={(e) => {
                              if (e.currentTarget.src !== FALLBACK_IMAGE) {
                                e.currentTarget.src = FALLBACK_IMAGE;
                              }
                            }}
                            className="h-16 w-12 shrink-0 rounded border border-slate-200 bg-slate-50 object-cover"
                          />
                          <div className="min-w-0">
                            {bookId ? (
                              <Link
                                to={`/books/${bookId}`}
                                className="line-clamp-2 text-sm font-semibold text-[#222222] transition hover:text-[#8f191a]"
                              >
                                {item.title}
                              </Link>
                            ) : (
                              <p className="line-clamp-2 text-sm font-semibold text-[#222222]">
                                {item.title}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-slate-500">
                              <span className="font-medium text-[#d70018]">
                                {formatPrice(item.price)}
                              </span>{' '}
                              × {item.quantity}
                            </p>
                          </div>
                        </div>

                        <div className="text-right text-sm font-bold text-[#222222]">
                          {formatPrice(subtotal)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>
                          Người nhận:{' '}
                          <strong className="text-[#222222]">
                            {order.shippingAddress?.fullName || '—'}
                          </strong>
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>
                          Điện thoại:{' '}
                          <strong className="text-[#222222]">
                            {order.shippingAddress?.phone || '—'}
                          </strong>
                        </span>
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>
                          Địa chỉ:{' '}
                          <span className="text-[#222222]">
                            {order.shippingAddress?.address || '—'}
                          </span>
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <CreditCard className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>
                          Thanh toán: <strong className="text-[#222222]">{paymentLabel}</strong>
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
                  <div className="text-sm text-slate-600">
                    Tổng thanh toán:{' '}
                    <span className="text-base font-extrabold text-[#d70018]">
                      {formatPrice(order.totalPrice)}
                    </span>
                  </div>

                  {order.status === 'pending' && (
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => handleCancel(order._id)}
                      className="rounded border border-[#d70018] bg-white px-4 py-2 text-xs font-bold uppercase text-[#d70018] transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isCancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
