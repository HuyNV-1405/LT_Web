import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = () => {
    api
      .get('/orders', { params: statusFilter ? { status: statusFilter } : {} })
      .then((res) => setOrders(res.data || []))
      .catch(console.error);
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: nextStatus });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Cập nhật trạng thái thất bại');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Đơn hàng</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="shipping">Đang giao</option>
          <option value="completed">Hoàn tất</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Mã đơn</th>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Tổng tiền</th>
              <th className="px-4 py-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order._id}>
                <td className="px-4 py-3 font-medium">#{order._id.slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{order.shippingAddress?.fullName}</p>
                  <p className="text-xs text-slate-500">{order.user?.email}</p>
                </td>
                <td className="px-4 py-3 font-semibold text-rose-600">
                  {order.totalPrice.toLocaleString('vi-VN')} đ
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    disabled={order.status === 'completed' || order.status === 'cancelled'}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs disabled:bg-slate-100"
                  >
                    <option value="pending">Chờ xác nhận</option>
                    <option value="shipping">Đang giao</option>
                    <option value="completed">Hoàn tất</option>
                    <option value="cancelled">Hủy</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
