import { useEffect, useState } from 'react';
import api from '../../services/api';

const STATUS_LABELS = {
  pending: { label: 'Chờ xác nhận', cls: 'bg-amber-100 text-amber-800' },
  shipping: { label: 'Đang giao', cls: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Đã giao', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Đã hủy', cls: 'bg-rose-100 text-rose-800' },
};

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    setLoading(true);
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể hủy đơn hàng');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Đơn hàng của tôi</h1>
      {loading ? (
        <p className="mt-4 text-slate-500">Đang tải đơn hàng...</p>
      ) : orders.length === 0 ? (
        <p className="mt-4 text-slate-500">Bạn chưa có đơn hàng nào.</p>
      ) : (
        <div className="mt-4 space-y-4">
          {orders.map((order) => {
            const st = STATUS_LABELS[order.status] || STATUS_LABELS.pending;
            return (
              <div key={order._id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <span className="text-sm font-medium text-slate-500">
                    Mã đơn: #{order._id.slice(-8).toUpperCase()}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>
                    {st.label}
                  </span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {item.title} × {item.quantity}
                      </span>
                      <span>{(item.price * item.quantity).toLocaleString('vi-VN')} đ</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="font-bold text-rose-600">
                    Tổng: {order.totalPrice.toLocaleString('vi-VN')} đ
                  </span>
                  {order.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(order._id)}
                      className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Hủy đơn hàng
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
