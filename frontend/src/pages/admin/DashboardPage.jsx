import { useEffect, useState } from 'react';
import api from '../../services/api';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Đang tải thống kê...</p>;
  if (!stats) return <p className="text-rose-600">Không thể tải dữ liệu thống kê.</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Thống kê tổng quan</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Tổng doanh thu</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {stats.totalRevenue.toLocaleString('vi-VN')} đ
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Tổng đầu sách</p>
          <p className="mt-2 text-2xl font-bold text-indigo-600">{stats.totalBooks}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Tổng hàng tồn kho</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{stats.totalStock}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Khách hàng</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{stats.totalUsers}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-800">Đơn hàng theo trạng thái</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg bg-amber-50 p-4">
            <p className="text-xs font-medium text-amber-700">Chờ xác nhận</p>
            <p className="mt-1 text-xl font-bold text-amber-900">{stats.ordersByStatus.pending}</p>
          </div>
          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-xs font-medium text-blue-700">Đang giao</p>
            <p className="mt-1 text-xl font-bold text-blue-900">{stats.ordersByStatus.shipping}</p>
          </div>
          <div className="rounded-lg bg-emerald-50 p-4">
            <p className="text-xs font-medium text-emerald-700">Hoàn tất</p>
            <p className="mt-1 text-xl font-bold text-emerald-900">{stats.ordersByStatus.completed}</p>
          </div>
          <div className="rounded-lg bg-rose-50 p-4">
            <p className="text-xs font-medium text-rose-700">Đã hủy</p>
            <p className="mt-1 text-xl font-bold text-rose-900">{stats.ordersByStatus.cancelled}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
