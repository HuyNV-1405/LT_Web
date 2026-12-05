import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Calendar, Package, RefreshCw, Search, X } from 'lucide-react';
import api from '../../services/api';

const STATUS_META = {
  pending: { label: 'Chờ xác nhận', cls: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Xác nhận & Đóng hàng', cls: 'bg-indigo-100 text-indigo-800' },
  shipping: { label: 'Đang giao', cls: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Hoàn tất', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'Đã hủy', cls: 'bg-rose-100 text-rose-800' },
};

const STATUS_TABS = [
  { key: '', label: 'Tất cả', countKey: 'all' },
  { key: 'pending', label: 'Chờ xác nhận', countKey: 'pending' },
  { key: 'confirmed', label: 'Xác nhận & Đóng hàng', countKey: 'confirmed' },
  { key: 'shipping', label: 'Đang giao', countKey: 'shipping' },
  { key: 'completed', label: 'Hoàn tất', countKey: 'completed' },
  { key: 'cancelled', label: 'Đã hủy', countKey: 'cancelled' },
];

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

const PAGE_LIMIT = 10;

const pad2 = (n) => String(n).padStart(2, '0');
const formatDMY = (y, m, d) => `${pad2(d)}/${pad2(m)}/${y}`;

const getTodayLocalStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
};

const getRangeDisplay = (timeMode, selectedDate, selectedMonth, selectedYear) => {
  if (timeMode === 'month') {
    const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
    return `${formatDMY(selectedYear, selectedMonth, 1)} - ${formatDMY(
      selectedYear,
      selectedMonth,
      lastDay
    )}`;
  }
  const [y, m, d] = (selectedDate || getTodayLocalStr()).split('-').map(Number);
  if (timeMode === 'day') {
    const str = formatDMY(y, m, d);
    return `${str} - ${str}`;
  }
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
  const todayStr = getTodayLocalStr();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status') || '';
  const statusFilter = Object.prototype.hasOwnProperty.call(STATUS_META, rawStatus)
    ? rawStatus
    : '';
  const rawTimeMode = searchParams.get('timeMode') || 'all';
  const timeMode = ['all', 'day', 'week', 'month'].includes(rawTimeMode) ? rawTimeMode : 'all';
  const selectedDate = searchParams.get('date') || todayStr;
  const selectedMonth = Math.min(
    12,
    Math.max(1, Number(searchParams.get('month')) || currentMonth)
  );
  const selectedYear = Number(searchParams.get('year')) || currentYear;
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [pageInput, setPageInput] = useState(String(page));

  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 1 });
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    pending: 0,
    confirmed: 0,
    shipping: 0,
    completed: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const requestIdRef = useRef(0);
  const dateInputRef = useRef(null);
  const monthPickerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(e.target)) {
        setMonthPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined || (k === 'timeMode' && v === 'all')) {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });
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
        const params = {
          page,
          limit: PAGE_LIMIT,
          timeMode,
        };
        if (statusFilter) params.status = statusFilter;
        if (debouncedSearch) params.search = debouncedSearch;
        if (timeMode === 'day' || timeMode === 'week') params.date = selectedDate;
        if (timeMode === 'month') {
          params.month = selectedMonth;
          params.year = selectedYear;
        }

        const { data } = await api.get('/orders', { params });
        if (reqId === requestIdRef.current) {
          if (Array.isArray(data)) {
            setOrders(data);
            setPagination({ total: data.length, page: 1, limit: PAGE_LIMIT, totalPages: 1 });
          } else {
            setOrders(Array.isArray(data?.orders) ? data.orders : []);
            setPagination(
              data?.pagination || { total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 1 }
            );
            if (data?.statusCounts) {
              setStatusCounts(data.statusCounts);
            }
          }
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
    [statusFilter, debouncedSearch, timeMode, selectedDate, selectedMonth, selectedYear, page]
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

  const years = Array.from({ length: 5 }, (_, i) => currentYear - 3 + i);
  const rangeDisplay =
    timeMode !== 'all' ? getRangeDisplay(timeMode, selectedDate, selectedMonth, selectedYear) : '';

  const startRecord = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endRecord = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Quản lý Đơn hàng</h1>

      {/* Thanh Tab trạng thái có sẵn số đếm */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          const count = Number(statusCounts[tab.countKey] || 0);
          return (
            <button
              key={tab.key || 'all'}
              type="button"
              onClick={() => updateParams({ status: tab.key, page: 1 })}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#8f191a] bg-[#8f191a] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#8f191a] hover:text-[#8f191a]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Thanh tìm kiếm + Bộ lọc thời gian */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3">
        {/* Tìm kiếm */}
        <div className="relative min-w-[230px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (page !== 1) updateParams({ page: 1 });
            }}
            placeholder="Tìm theo mã đơn, tên khách, SĐT, email..."
            className="w-full rounded border border-slate-300 py-2 pl-9 pr-8 text-xs focus:border-[#8f191a] focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setDebouncedSearch('');
                updateParams({ search: '', page: 1 });
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Xóa tìm kiếm"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Lọc thời gian */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex overflow-hidden rounded border border-slate-300">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'day', label: 'Theo ngày' },
              { id: 'week', label: 'Theo tuần' },
              { id: 'month', label: 'Theo tháng' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  updateParams({
                    timeMode: t.id,
                    date: t.id === 'day' || t.id === 'week' ? selectedDate : '',
                    month: t.id === 'month' ? selectedMonth : '',
                    year: t.id === 'month' ? selectedYear : '',
                    page: 1,
                  })
                }
                className={`px-3 py-1.5 text-xs font-semibold transition ${
                  timeMode === t.id
                    ? 'bg-[#8f191a] text-white'
                    : 'bg-white text-slate-700 hover:bg-red-50 hover:text-[#8f191a]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {timeMode === 'month' && (
            <div className="relative" ref={monthPickerRef}>
              <button
                type="button"
                onClick={() => setMonthPickerOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#222] transition hover:border-[#8f191a]"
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
                      onChange={(e) =>
                        updateParams({ year: Number(e.target.value), month: selectedMonth, page: 1 })
                      }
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
                          updateParams({ month: m, year: selectedYear, page: 1 });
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
          )}

          {(timeMode === 'day' || timeMode === 'week') && (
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
                className="flex items-center gap-2.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#222] transition hover:border-[#8f191a]"
              >
                <span>{rangeDisplay}</span>
                <Calendar className="h-4 w-4 text-slate-600" />
              </button>
              <input
                ref={dateInputRef}
                type="date"
                aria-label="Chọn ngày lọc đơn"
                value={selectedDate}
                onChange={(e) =>
                  updateParams({ date: e.target.value || todayStr, page: 1 })
                }
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
            </div>
          )}
        </div>
      </div>

      {/* Danh sách đơn hàng */}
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
            Không có đơn hàng nào phù hợp với bộ lọc hiện tại.
          </p>
        </div>
      ) : (
        <>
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

          {/* Thanh phân trang cuối trang căn bên phải giống mẫu (←) [ Trang [1] / N ] (→) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs font-medium text-slate-500">
              Hiển thị{' '}
              <strong className="text-[#222]">
                {startRecord}–{endRecord}
              </strong>{' '}
              / <strong className="text-[#222]">{pagination.total}</strong> đơn hàng
            </span>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParams({ page: pagination.page - 1 })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-[#8f191a] hover:text-[#8f191a] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Trang trước"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = Math.floor(Number(pageInput));
                  if (Number.isFinite(num)) {
                    const clamped = Math.min(pagination.totalPages, Math.max(1, num));
                    updateParams({ page: clamped });
                    setPageInput(String(clamped));
                  } else {
                    setPageInput(String(pagination.page));
                  }
                }}
                className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-[#222]"
              >
                <span>Trang</span>
                <input
                  type="number"
                  min={1}
                  max={pagination.totalPages}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={() => setPageInput(String(pagination.page))}
                  aria-label="Nhập số trang"
                  className="w-11 rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-center text-xs font-bold text-[#8f191a] focus:border-[#8f191a] focus:bg-white focus:outline-none"
                />
                <span className="text-slate-500">/ {pagination.totalPages}</span>
              </form>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateParams({ page: pagination.page + 1 })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-[#8f191a] hover:text-[#8f191a] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Trang sau"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminOrdersPage;
