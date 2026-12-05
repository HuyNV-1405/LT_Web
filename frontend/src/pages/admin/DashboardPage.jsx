import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Boxes,
  Calendar,
  CircleDollarSign,
  Package,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import api from '../../services/api';

const STATUS_CARDS = [
  {
    key: 'pending',
    label: 'Chờ xác nhận',
    badgeCls: 'bg-amber-100 text-amber-800',
    cardCls: 'border-slate-200 bg-white',
    barCls: 'bg-amber-500',
    countCls: 'text-[#222222]',
  },
  {
    key: 'confirmed',
    label: 'Xác nhận & Đóng hàng',
    badgeCls: 'bg-indigo-100 text-indigo-800',
    cardCls: 'border-slate-200 bg-white',
    barCls: 'bg-indigo-500',
    countCls: 'text-[#222222]',
  },
  {
    key: 'shipping',
    label: 'Đang giao',
    badgeCls: 'bg-blue-100 text-blue-800',
    cardCls: 'border-slate-200 bg-white',
    barCls: 'bg-blue-500',
    countCls: 'text-[#222222]',
  },
  {
    key: 'completed',
    label: 'Hoàn tất',
    badgeCls: 'bg-emerald-100 text-emerald-800',
    cardCls: 'border-slate-200 bg-white',
    barCls: 'bg-emerald-500',
    countCls: 'text-[#222222]',
  },
  {
    key: 'cancelled',
    label: 'Đã hủy',
    badgeCls: 'bg-rose-100 text-rose-800',
    cardCls: 'border-slate-200 bg-white',
    barCls: 'bg-rose-500',
    countCls: 'text-[#222222]',
  },
];

const getTodayLocalStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const pad2 = (n) => String(n).padStart(2, '0');

const formatDMY = (year, month, day) => `${pad2(day)}/${pad2(month)}/${year}`;

const getRangeDisplay = (mode, selectedDate, selectedMonth, selectedYear) => {
  if (mode === 'month') {
    const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
    return `${formatDMY(selectedYear, selectedMonth, 1)} - ${formatDMY(selectedYear, selectedMonth, lastDay)}`;
  }

  const [y, m, d] = (selectedDate || getTodayLocalStr()).split('-').map(Number);
  if (mode === 'day') {
    const str = formatDMY(y, m, d);
    return `${str} - ${str}`;
  }

  // week: Thứ 2 -> Chủ Nhật
  const anchor = new Date(y, m - 1, d);
  const dow = anchor.getDay();
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  const mon = new Date(y, m - 1, d + diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  return `${formatDMY(mon.getFullYear(), mon.getMonth() + 1, mon.getDate())} - ${formatDMY(
    sun.getFullYear(),
    sun.getMonth() + 1,
    sun.getDate()
  )}`;
};

const formatCompactMoney = (val) => {
  if (!val) return '0';
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}tr`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(val);
};

const getNiceMax = (rawMax, isInteger = false) => {
  if (!rawMax || rawMax <= 0) return isInteger ? 4 : 400_000;
  if (isInteger) {
    return Math.max(4, Math.ceil(rawMax / 4) * 4);
  }
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / magnitude;
  const niceNorm = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return niceNorm * magnitude;
};

const GroupedStatusBarChart = ({
  title,
  subtitle,
  icon: Icon,
  data,
  seriesKey,
  isInteger = false,
  formatYAxis,
  formatValue,
  totalSummary,
  totalSummaryLabel,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const allValues = [];
  for (const item of data) {
    const map = item[seriesKey] || {};
    for (const st of STATUS_CARDS) {
      allValues.push(Number(map[st.key] || 0));
    }
  }
  const rawMax = Math.max(0, ...allValues);
  const niceMax = getNiceMax(rawMax, isInteger);
  const ticks = [niceMax, (niceMax * 3) / 4, niceMax / 2, niceMax / 4, 0];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase text-[#8f191a]">
            <Icon className="h-4 w-4" />
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-500">{totalSummaryLabel}</p>
          <p className="text-sm font-extrabold text-[#222222]">{totalSummary}</p>
        </div>
      </div>

      {/* Chú thích 5 màu trạng thái (Legend) */}
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        {STATUS_CARDS.map((st) => (
          <span key={st.key} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${st.barCls}`} />
            <span>{st.label}</span>
          </span>
        ))}
      </div>

      {/* Khu vực biểu đồ */}
      <div className="relative mt-2 flex h-72">
        {/* Trục tung Y */}
        <div className="flex w-12 shrink-0 flex-col justify-between pb-8 pr-2 text-right text-[11px] font-medium text-slate-500">
          {ticks.map((t, idx) => (
            <span key={idx}>{formatYAxis(t)}</span>
          ))}
        </div>

        {/* Vùng lưới & Nhóm 5 cột */}
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-x-0 bottom-8 top-0 flex flex-col justify-between">
            {ticks.map((_, idx) => (
              <div
                key={idx}
                className={`w-full border-t ${
                  idx === ticks.length - 1
                    ? 'border-slate-300'
                    : 'border-dashed border-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="relative z-10 flex h-full items-end gap-2 pb-8 pl-2 pr-1 sm:gap-4">
            {data.map((item, idx) => {
              const statusMap = item[seriesKey] || {};
              const isHovered = hoveredIdx === idx;

              return (
                <div
                  key={item.key}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`relative flex h-full flex-1 flex-col items-center justify-end rounded-t transition ${
                    isHovered ? 'bg-slate-100/70' : ''
                  }`}
                >
                  {/* Tooltip chi tiết 5 trạng thái khi hover */}
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-2 z-30 w-52 -translate-y-full rounded-md bg-slate-900 p-2.5 text-[11px] text-white shadow-xl">
                      <p className="mb-1.5 border-b border-slate-700 pb-1 font-bold text-amber-300">
                        {item.fullLabel}
                      </p>
                      <div className="space-y-1">
                        {STATUS_CARDS.map((st) => {
                          const val = Number(statusMap[st.key] || 0);
                          return (
                            <div key={st.key} className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 text-slate-200">
                                <span className={`h-2 w-2 rounded-full ${st.barCls}`} />
                                {st.label}
                              </span>
                              <span className="font-bold text-white">{formatValue(val)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 5 cột màu đứng sát nhau */}
                  <div className="flex h-full w-full items-end justify-center gap-[2px] px-0.5 sm:gap-1">
                    {STATUS_CARDS.map((st) => {
                      const val = Number(statusMap[st.key] || 0);
                      const heightPercent = niceMax > 0 ? Math.min(100, (val / niceMax) * 100) : 0;
                      return (
                        <div
                          key={st.key}
                          className={`flex-1 max-w-[16px] rounded-t-sm transition-all duration-300 ${st.barCls}`}
                          style={{
                            height: val > 0 ? `${Math.max(heightPercent, 3)}%` : '2px',
                            opacity: val > 0 ? 1 : 0.18,
                          }}
                        />
                      );
                    })}
                  </div>

                  {/* Nhãn trục hoành X */}
                  <span
                    className={`absolute -bottom-6 text-[11px] ${
                      item.isActive ? 'font-bold text-[#8f191a]' : 'font-medium text-slate-500'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const todayStr = getTodayLocalStr();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [mode, setMode] = useState('day'); // 'day' | 'week' | 'month'
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  const dateInputRef = useRef(null);
  const monthPickerRef = useRef(null);

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleOutside = (e) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(e.target)) {
        setMonthPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params =
        mode === 'month'
          ? { mode: 'month', month: selectedMonth, year: selectedYear }
          : { mode, date: selectedDate };
      const { data } = await api.get('/dashboard/stats', { params });
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải dữ liệu thống kê.');
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, [mode, selectedDate, selectedMonth, selectedYear]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const years = Array.from({ length: 5 }, (_, i) => currentYear - 3 + i);
  const rangeDisplay = getRangeDisplay(mode, selectedDate, selectedMonth, selectedYear);

  const ordersByStatus = stats?.ordersByStatus || {};
  const totalOrders = STATUS_CARDS.reduce(
    (sum, item) => sum + Number(ordersByStatus[item.key] || 0),
    0
  );
  const chartData = stats?.chartData || [];
  const chartTotalRevenue = chartData.reduce((s, i) => s + Number(i.revenue || 0), 0);
  const chartTotalOrders = chartData.reduce((s, i) => s + Number(i.orders || 0), 0);

  const kpiCards = [
    {
      label: 'Tổng doanh thu',
      value: `${Number(stats?.totalRevenue || 0).toLocaleString('vi-VN')}đ`,
      subtitle: 'Từ đơn đã xác nhận & đóng hàng',
      icon: CircleDollarSign,
      iconWrap: 'text-[#222222]',
      valueCls: 'text-[#222222]',
    },
    {
      label: 'Tổng đầu sách',
      value: Number(stats?.totalBooks || 0).toLocaleString('vi-VN'),
      subtitle: 'Đầu sách đang quản lý',
      icon: BookOpen,
      iconWrap: 'text-[#222222]',
      valueCls: 'text-[#222222]',
    },
    {
      label: 'Tổng hàng tồn kho',
      value: Number(stats?.totalStock || 0).toLocaleString('vi-VN'),
      subtitle: 'Cuốn sách còn trong kho',
      icon: Boxes,
      iconWrap: 'text-[#222222]',
      valueCls: 'text-[#222222]',
    },
    {
      label: 'Khách hàng',
      value: Number(stats?.totalUsers || 0).toLocaleString('vi-VN'),
      subtitle: 'Tài khoản khách hàng',
      icon: Users,
      iconWrap: 'text-[#222222]',
      valueCls: 'text-[#222222]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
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

      {/* Bộ lọc thời gian: Ngày / Tuần / Tháng trong năm */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-slate-600">
            <Calendar className="h-4 w-4 text-[#8f191a]" />
            Thời gian:
          </span>

          <div className="inline-flex overflow-hidden rounded border border-slate-300">
            {[
              { id: 'day', label: 'Theo ngày' },
              { id: 'week', label: 'Theo tuần' },
              { id: 'month', label: 'Theo tháng' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold transition ${
                  mode === tab.id
                    ? 'bg-[#8f191a] text-white'
                    : 'bg-white text-slate-700 hover:bg-red-50 hover:text-[#8f191a]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'month' ? (
            <div className="relative" ref={monthPickerRef}>
              <button
                type="button"
                onClick={() => setMonthPickerOpen((prev) => !prev)}
                className="flex items-center gap-3 rounded border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#222] transition hover:border-[#8f191a]"
              >
                <span>{rangeDisplay}</span>
                <Calendar className="h-4 w-4 text-slate-600" />
              </button>

              {monthPickerOpen && (
                <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-md border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-slate-600">Chọn năm:</span>
                    <select
                      aria-label="Chọn năm"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold focus:border-[#8f191a] focus:outline-none"
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSelectedMonth(m);
                          setMonthPickerOpen(false);
                        }}
                        className={`rounded py-1.5 text-xs font-semibold transition ${
                          selectedMonth === m
                            ? 'bg-[#8f191a] text-white'
                            : 'bg-slate-50 text-slate-700 hover:bg-red-50 hover:text-[#8f191a]'
                        }`}
                      >
                        Tháng {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (dateInputRef.current?.showPicker) {
                    dateInputRef.current.showPicker();
                  } else {
                    dateInputRef.current?.focus();
                  }
                }}
                className="flex items-center gap-3 rounded border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#222] transition hover:border-[#8f191a]"
              >
                <span>{rangeDisplay}</span>
                <Calendar className="h-4 w-4 text-slate-600" />
              </button>
              <input
                ref={dateInputRef}
                type="date"
                aria-label="Chọn ngày"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value || todayStr)}
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
            </div>
          )}

          {((mode !== 'month' && selectedDate !== todayStr) ||
            (mode === 'month' &&
              (selectedMonth !== currentMonth || selectedYear !== currentYear))) && (
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayStr);
                setSelectedMonth(currentMonth);
                setSelectedYear(currentYear);
              }}
              className="rounded border border-[#8f191a] px-2.5 py-2 text-xs font-semibold text-[#8f191a] hover:bg-red-50"
            >
              Hôm nay
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#8f191a]" />
          <p className="mt-3 text-sm text-slate-500">Đang tải thống kê...</p>
        </div>
      ) : error || !stats ? (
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
      ) : (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map(({ label, value, subtitle, icon: Icon, iconWrap, valueCls }) => (
              <div key={label} className="rounded-md border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#8f191a]">
                      {label}
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#222222]">{value}</p>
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

          {/* Đơn hàng theo trạng thái */}
          <div className="rounded-md border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-extrabold uppercase text-[#8f191a]">
                  Đơn hàng theo trạng thái
                </h2>
                <p className="mt-1 text-xs font-bold text-[#222222]">
                  Tổng số đơn hàng: {totalOrders.toLocaleString('vi-VN')}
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

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {STATUS_CARDS.map((item) => {
                const count = Number(ordersByStatus[item.key] || 0);
                const percent =
                  totalOrders > 0 ? Math.round((count / totalOrders) * 1000) / 10 : 0;

                const orderQuery = new URLSearchParams({ status: item.key, timeMode: mode });
                if (mode === 'month') {
                  orderQuery.set('month', String(selectedMonth));
                  orderQuery.set('year', String(selectedYear));
                } else {
                  orderQuery.set('date', selectedDate);
                }

                return (
                  <Link
                    key={item.key}
                    to={`/admin/orders?${orderQuery.toString()}`}
                    className={`block rounded-md border p-4 transition hover:border-[#8f191a] hover:shadow-sm ${item.cardCls}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${item.badgeCls}`}
                      >
                        {item.label}
                      </span>
                      <span className="text-xs font-bold text-[#222222]">{percent}%</span>
                    </div>

                    <p className="mt-3 text-2xl font-extrabold text-[#222222]">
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
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 2 BIỂU ĐỒ NẰM DỌC FULL CHIỀU RỘNG: 5 CỘT TRẠNG THÁI CHO DOANH THU & SỐ ĐƠN */}
          <div className="space-y-5">
            <GroupedStatusBarChart
              title="Biểu đồ Doanh thu"
              subtitle={`So sánh giá trị đơn hàng theo trạng thái — ${stats.period?.chartSubtitle || ''}`}
              icon={TrendingUp}
              data={chartData}
              seriesKey="revenueByStatus"
              isInteger={false}
              formatYAxis={(val) => formatCompactMoney(val)}
              formatValue={(val) => `${Number(val || 0).toLocaleString('vi-VN')}đ`}
              totalSummaryLabel="Tổng doanh thu giai đoạn"
              totalSummary={`${chartTotalRevenue.toLocaleString('vi-VN')}đ`}
            />

            <GroupedStatusBarChart
              title="Biểu đồ Số đơn hàng"
              subtitle={`So sánh số lượng đơn theo trạng thái — ${stats.period?.chartSubtitle || ''}`}
              icon={BarChart3}
              data={chartData}
              seriesKey="ordersByStatus"
              isInteger={true}
              formatYAxis={(val) => String(Math.round(val))}
              formatValue={(val) => `${val} đơn`}
              totalSummaryLabel="Tổng số đơn giai đoạn"
              totalSummary={`${chartTotalOrders.toLocaleString('vi-VN')} đơn`}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
