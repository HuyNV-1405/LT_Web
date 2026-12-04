import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Boxes,
  CircleDollarSign,
  Package,
  RefreshCw,
  Users,
} from 'lucide-react';
import api from '../../services/api';

const STATUS_CARDS = [
  {
    key: 'pending',
    label: 'Chờ xác nhận',
    badgeCls: 'bg-amber-100 text-amber-800',
    cardCls: 'border-amber-200 bg-amber-50/40',
    barCls: 'bg-amber-500',
    countCls: 'text-amber-900',
  },
  {
    key: 'shipping',
    label: 'Đang giao',
    badgeCls: 'bg-blue-100 text-blue-800',
    cardCls: 'border-blue-200 bg-blue-50/40',
    barCls: 'bg-blue-500',
    countCls: 'text-blue-900',
  },
  {
    key: 'completed',
    label: 'Hoàn tất',
    badgeCls: 'bg-emerald-100 text-emerald-800',
    cardCls: 'border-emerald-200 bg-emerald-50/40',
    barCls: 'bg-emerald-500',
    countCls: 'text-emerald-900',
  },
  {
    key: 'cancelled',
    label: 'Đã hủy',
    badgeCls: 'bg-rose-100 text-rose-800',
    cardCls: 'border-rose-200 bg-rose-50/40',
    barCls: 'bg-rose-500',
    countCls: 'text-rose-900',
  },
];

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/dashboard/stats');
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải dữ liệu thống kê.');
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Thống kê tổng quan</h1>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
          >
            <Package className="h-4 w-4" />
            Quản lý Đơn hàng
          </Link>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#8f191a]" />
          <p className="mt-3 text-sm text-slate-500">Đang tải thống kê...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Thống kê tổng quan</h1>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
          >
            <Package className="h-4 w-4" />
            Quản lý Đơn hàng
          </Link>
        </div>
        <div className="rounded-md border border-rose-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[#d70018]" />
          <p className="mt-3 text-sm font-medium text-[#222222]">
            {error || 'Không thể tải dữ liệu thống kê.'}
          </p>
          <button
            type="button"
            onClick={fetchStats}
            className="mt-4 inline-flex items-center gap-2 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const ordersByStatus = stats.ordersByStatus || {};
  const totalOrders = STATUS_CARDS.reduce(
    (sum, item) => sum + Number(ordersByStatus[item.key] || 0),
    0
  );

  const kpiCards = [
    {
      label: 'Tổng doanh thu',
      value: `${Number(stats.totalRevenue || 0).toLocaleString('vi-VN')}đ`,
      subtitle: 'Từ đơn hàng đã hoàn tất',
      icon: CircleDollarSign,
      iconWrap: 'bg-rose-50 text-[#d70018]',
      valueCls: 'text-[#d70018]',
    },
    {
      label: 'Tổng đầu sách',
      value: Number(stats.totalBooks || 0).toLocaleString('vi-VN'),
      subtitle: 'Đầu sách đang quản lý',
      icon: BookOpen,
      iconWrap: 'bg-red-50 text-[#8f191a]',
      valueCls: 'text-[#8f191a]',
    },
    {
      label: 'Tổng hàng tồn kho',
      value: Number(stats.totalStock || 0).toLocaleString('vi-VN'),
      subtitle: 'Cuốn sách còn trong kho',
      icon: Boxes,
      iconWrap: 'bg-amber-50 text-amber-700',
      valueCls: 'text-[#222222]',
    },
    {
      label: 'Khách hàng',
      value: Number(stats.totalUsers || 0).toLocaleString('vi-VN'),
      subtitle: 'Tài khoản khách hàng',
      icon: Users,
      iconWrap: 'bg-blue-50 text-blue-700',
      valueCls: 'text-[#222222]',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Thống kê tổng quan</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Tổng hợp doanh thu, kho sách, người dùng và tiến độ xử lý đơn hàng
          </p>
        </div>

        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white transition hover:bg-[#741314]"
        >
          <Package className="h-4 w-4" />
          Quản lý Đơn hàng
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map(({ label, value, subtitle, icon: Icon, iconWrap, valueCls }) => (
          <div key={label} className="rounded-md border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className={`mt-2 text-2xl font-extrabold ${valueCls}`}>{value}</p>
              </div>
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
          </div>
        ))}
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-extrabold uppercase text-[#8f191a]">
              Đơn hàng theo trạng thái
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Tổng số đơn hàng:{' '}
              <strong className="text-[#222222]">{totalOrders.toLocaleString('vi-VN')}</strong>
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#8f191a] hover:underline"
          >
            Xem đơn hàng
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATUS_CARDS.map((item) => {
            const count = Number(ordersByStatus[item.key] || 0);
            const percent = totalOrders > 0 ? Math.round((count / totalOrders) * 1000) / 10 : 0;

            return (
              <div key={item.key} className={`rounded-md border p-4 ${item.cardCls}`}>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.badgeCls}`}
                  >
                    {item.label}
                  </span>
                  <span className="text-xs font-bold text-slate-600">{percent}%</span>
                </div>

                <p className={`mt-3 text-2xl font-extrabold ${item.countCls}`}>
                  {count.toLocaleString('vi-VN')}
                </p>
                <p className="text-xs text-slate-500">đơn hàng</p>

                <div
                  role="progressbar"
                  aria-label={`${item.label}: ${percent}%`}
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.barCls}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
