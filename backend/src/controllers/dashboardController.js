import Book from '../models/Book.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_SHORT_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const DAY_FULL_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];

const pad2 = (n) => String(n).padStart(2, '0');

const toVnDate = (date = new Date()) => new Date(date.getTime() + VN_OFFSET_MS);

const vnStartOfDayToUtc = (year, monthIndex, day) =>
  new Date(Date.UTC(year, monthIndex, day, 0, 0, 0, 0) - VN_OFFSET_MS);

const parseDateStr = (raw) => {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    const [y, m, d] = raw.trim().split('-').map(Number);
    const check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d) {
      return { year: y, month: m, day: d };
    }
  }
  const nowVn = toVnDate();
  return {
    year: nowVn.getUTCFullYear(),
    month: nowVn.getUTCMonth() + 1,
    day: nowVn.getUTCDate(),
  };
};

const createEmptyStatusMap = () => ({
  pending: 0,
  confirmed: 0,
  shipping: 0,
  completed: 0,
  cancelled: 0,
});

const formatDateDMY = (year, month, day) => `${pad2(day)}/${pad2(month)}/${year}`;
const formatDateKey = (year, month, day) => `${year}-${pad2(month)}-${pad2(day)}`;

export const getDashboardStats = async (req, res, next) => {
  try {
    const rawMode = String(req.query?.mode || 'day').toLowerCase();
    const mode = ['day', 'week', 'month'].includes(rawMode) ? rawMode : 'day';

    const nowVn = toVnDate();
    const parsedDate = parseDateStr(req.query?.date);

    let periodStart;
    let periodEnd;
    let chartStart;
    let chartEnd;
    let periodLabel = '';
    let chartSubtitle = '';
    let chartBuckets = [];

    if (mode === 'month') {
      const year = Number(req.query?.year) || nowVn.getUTCFullYear();
      const monthRaw = Number(req.query?.month) || nowVn.getUTCMonth() + 1;
      const month = Math.min(12, Math.max(1, Math.floor(monthRaw)));

      periodStart = vnStartOfDayToUtc(year, month - 1, 1);
      periodEnd = vnStartOfDayToUtc(year, month, 1);
      chartStart = vnStartOfDayToUtc(year, 0, 1);
      chartEnd = vnStartOfDayToUtc(year + 1, 0, 1);

      periodLabel = `Tháng ${pad2(month)}/${year}`;
      chartSubtitle = `Các tháng trong năm ${year}`;

      chartBuckets = Array.from({ length: 12 }, (_, idx) => {
        const m = idx + 1;
        return {
          key: `${year}-${pad2(m)}`,
          label: `T${m}`,
          fullLabel: `Tháng ${m}/${year}`,
          orders: 0,
          completedOrders: 0,
          revenue: 0,
          ordersByStatus: createEmptyStatusMap(),
          revenueByStatus: createEmptyStatusMap(),
          isActive: m === month,
        };
      });
    } else {
      const { year, month, day } = parsedDate;
      const anchorUtcMidnight = new Date(Date.UTC(year, month - 1, day));
      const dow = anchorUtcMidnight.getUTCDay(); // 0=CN, 1=T2..6=T7
      const diffToMonday = dow === 0 ? -6 : 1 - dow;
      const mondayUtc = new Date(anchorUtcMidnight.getTime() + diffToMonday * DAY_MS);
      const sundayUtc = new Date(mondayUtc.getTime() + 6 * DAY_MS);

      const monY = mondayUtc.getUTCFullYear();
      const monM = mondayUtc.getUTCMonth() + 1;
      const monD = mondayUtc.getUTCDate();
      const sunY = sundayUtc.getUTCFullYear();
      const sunM = sundayUtc.getUTCMonth() + 1;
      const sunD = sundayUtc.getUTCDate();

      chartStart = vnStartOfDayToUtc(monY, monM - 1, monD);
      chartEnd = new Date(chartStart.getTime() + 7 * DAY_MS);

      if (mode === 'day') {
        periodStart = vnStartOfDayToUtc(year, month - 1, day);
        periodEnd = new Date(periodStart.getTime() + DAY_MS);
        periodLabel = `Ngày ${formatDateDMY(year, month, day)}`;
      } else {
        periodStart = chartStart;
        periodEnd = chartEnd;
        periodLabel = `Tuần ${formatDateDMY(monY, monM, monD)} – ${formatDateDMY(sunY, sunM, sunD)}`;
      }

      chartSubtitle = `Tuần từ ${pad2(monD)}/${pad2(monM)} đến ${pad2(sunD)}/${pad2(sunM)}/${sunY}`;
      const selectedKey = formatDateKey(year, month, day);

      chartBuckets = Array.from({ length: 7 }, (_, idx) => {
        const dUtc = new Date(mondayUtc.getTime() + idx * DAY_MS);
        const y = dUtc.getUTCFullYear();
        const m = dUtc.getUTCMonth() + 1;
        const d = dUtc.getUTCDate();
        const key = formatDateKey(y, m, d);
        return {
          key,
          label: DAY_SHORT_LABELS[idx],
          fullLabel: `${DAY_FULL_LABELS[idx]} (${pad2(d)}/${pad2(m)})`,
          orders: 0,
          completedOrders: 0,
          revenue: 0,
          ordersByStatus: createEmptyStatusMap(),
          revenueByStatus: createEmptyStatusMap(),
          isActive: mode === 'day' ? key === selectedKey : true,
        };
      });
    }

    const periodMatch = { createdAt: { $gte: periodStart, $lt: periodEnd } };
    const chartMatch = { createdAt: { $gte: chartStart, $lt: chartEnd } };

    const [totalBooks, totalUsers, stockAgg, revenueAgg, statusAgg, chartOrders] =
      await Promise.all([
        Book.countDocuments(),
        User.countDocuments({ role: 'user' }),
        Book.aggregate([{ $group: { _id: null, totalStock: { $sum: '$stock' } } }]),
        Order.aggregate([
          { $match: { ...periodMatch, status: { $in: ['confirmed', 'shipping', 'completed'] } } },
          { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
        ]),
        Order.aggregate([
          { $match: periodMatch },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Order.find(chartMatch).select('createdAt status totalPrice').lean(),
      ]);

    const ordersByStatus = {
      pending: 0,
      confirmed: 0,
      shipping: 0,
      completed: 0,
      cancelled: 0,
    };
    if (Array.isArray(statusAgg)) {
      for (const item of statusAgg) {
        if (item && Object.prototype.hasOwnProperty.call(ordersByStatus, item._id)) {
          ordersByStatus[item._id] = Number(item.count) || 0;
        }
      }
    }

    // Gom nhóm đơn hàng & doanh thu vào từng cột của biểu đồ theo giờ VN
    const bucketMap = new Map(chartBuckets.map((b) => [b.key, b]));
    for (const order of chartOrders) {
      if (!order?.createdAt) continue;
      const vn = toVnDate(new Date(order.createdAt));
      const y = vn.getUTCFullYear();
      const m = vn.getUTCMonth() + 1;
      const d = vn.getUTCDate();
      const key = mode === 'month' ? `${y}-${pad2(m)}` : formatDateKey(y, m, d);
      const bucket = bucketMap.get(key);
      if (!bucket) continue;

      const amount = Number(order.totalPrice) || 0;
      bucket.orders += 1;
      if (Object.prototype.hasOwnProperty.call(bucket.ordersByStatus, order.status)) {
        bucket.ordersByStatus[order.status] += 1;
        bucket.revenueByStatus[order.status] += amount;
      }
      if (['confirmed', 'shipping', 'completed'].includes(order.status)) {
        bucket.revenue += amount;
      }
      if (order.status === 'completed') {
        bucket.completedOrders += 1;
      }
    }

    res.status(200).json({
      totalRevenue: Number(revenueAgg?.[0]?.totalRevenue) || 0,
      totalBooks: Number(totalBooks) || 0,
      totalStock: Number(stockAgg?.[0]?.totalStock) || 0,
      totalUsers: Number(totalUsers) || 0,
      ordersByStatus,
      period: {
        mode,
        label: periodLabel,
        chartSubtitle,
      },
      chartData: chartBuckets,
    });
  } catch (error) {
    next(error);
  }
};
