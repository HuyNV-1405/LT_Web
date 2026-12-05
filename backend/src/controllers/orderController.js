import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Book from '../models/Book.js';

const VALID_ORDER_STATUSES = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];
const VALID_PAYMENT_METHODS = ['COD', 'BANK_TRANSFER'];
const ALLOWED_SOURCE_STATUSES = {
  confirmed: ['pending'],
  shipping: ['confirmed'],
  completed: ['shipping'],
  cancelled: ['pending', 'confirmed', 'shipping'],
};

const isValidObjectId = (id) => {
  if (id instanceof mongoose.Types.ObjectId) return true;
  if (typeof id !== 'string') return false;
  return /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);
};

const parsePositiveInt = (value) => {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 1 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const num = Number(trimmed);
    return Number.isSafeInteger(num) && num >= 1 ? num : null;
  }
  return null;
};

const rollbackStock = async (decrementedItems) => {
  for (const item of decrementedItems) {
    try {
      await Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } });
    } catch (rollbackError) {
      console.error(`Lỗi hoàn tồn kho cho sách ${item.book}:`, rollbackError);
    }
  }
};

const restoreOrderStock = async (items = []) => {
  for (const item of items) {
    if (item?.book && item?.quantity > 0) {
      await Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } });
    }
  }
};

export const createOrder = async (req, res, next) => {
  const decrementedItems = [];
  try {
    const { items, shippingAddress, paymentMethod = 'COD' } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Giỏ hàng trống' });
    }

    const mergedMap = new Map();
    for (const item of items) {
      if (!item || typeof item !== 'object' || !isValidObjectId(item.book)) {
        return res.status(400).json({ message: 'ID sách không hợp lệ' });
      }
      const qty = parsePositiveInt(item.quantity);
      if (qty === null) {
        return res.status(400).json({ message: 'Số lượng sách phải là số nguyên dương (>= 1)' });
      }
      const key = String(item.book).toLowerCase();
      if (mergedMap.has(key)) {
        const existing = mergedMap.get(key);
        const nextQty = existing.quantity + qty;
        if (!Number.isSafeInteger(nextQty)) {
          return res.status(400).json({ message: 'Số lượng sách không hợp lệ' });
        }
        existing.quantity = nextQty;
      } else {
        mergedMap.set(key, { book: item.book, quantity: qty });
      }
    }

    if (!shippingAddress || typeof shippingAddress !== 'object' || Array.isArray(shippingAddress)) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin giao hàng' });
    }
    const fullName = typeof shippingAddress.fullName === 'string' ? shippingAddress.fullName.trim() : '';
    const phone = typeof shippingAddress.phone === 'string' ? shippingAddress.phone.trim() : '';
    const address = typeof shippingAddress.address === 'string' ? shippingAddress.address.trim() : '';

    if (!fullName || !phone || !address) {
      return res.status(400).json({
        message: 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng',
      });
    }

    if (typeof paymentMethod !== 'string' || !VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ message: 'Phương thức thanh toán không hợp lệ' });
    }

    const mergedItems = Array.from(mergedMap.values());
    const preparedItems = [];
    let totalPrice = 0;

    for (const item of mergedItems) {
      const book = await Book.findById(item.book);
      if (!book) {
        return res.status(404).json({ message: `Không tìm thấy sách với ID: ${item.book}` });
      }
      if (typeof book.stock !== 'number' || book.stock < item.quantity) {
        return res.status(400).json({
          message: `Sách "${book.title}" chỉ còn ${book.stock ?? 0} cuốn trong kho`,
        });
      }
      preparedItems.push({
        book: book._id || item.book,
        title: book.title,
        price: book.price,
        quantity: item.quantity,
        image: book.image || '',
      });
      totalPrice += book.price * item.quantity;
    }

    for (const item of preparedItems) {
      const updatedBook = await Book.findOneAndUpdate(
        { _id: item.book, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updatedBook) {
        await rollbackStock(decrementedItems);
        return res.status(400).json({
          message: `Sách "${item.title}" không đủ số lượng tồn kho`,
        });
      }
      decrementedItems.push({ book: item.book, quantity: item.quantity });
    }

    const order = await Order.create({
      user: req.user._id,
      items: preparedItems,
      shippingAddress: {
        fullName,
        phone,
        address,
      },
      paymentMethod,
      totalPrice,
    });

    res.status(201).json(order);
  } catch (error) {
    if (decrementedItems.length > 0) {
      await rollbackStock(decrementedItems);
    }
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

export const cancelMyOrder = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID đơn hàng không hợp lệ' });
    }

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, status: 'pending' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!order) {
      const existingOrder = await Order.findOne({ _id: req.params.id, user: req.user._id });
      if (!existingOrder) {
        return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
      }
      return res.status(400).json({ message: 'Chỉ có thể hủy đơn khi đang ở trạng thái Chờ xác nhận' });
    }

    await restoreOrderStock(order.items);

    res.status(200).json({ message: 'Đã hủy đơn hàng và hoàn lại tồn kho', order });
  } catch (error) {
    next(error);
  }
};

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const vnStartOfDayToUtc = (year, monthIndex, day) =>
  new Date(Date.UTC(year, monthIndex, day, 0, 0, 0, 0) - VN_OFFSET_MS);

const buildOrderTimeRange = ({ timeMode, date, month, year }) => {
  if (!timeMode || timeMode === 'all') return null;

  const nowVn = new Date(Date.now() + VN_OFFSET_MS);
  if (timeMode === 'month') {
    const y = Number(year) || nowVn.getUTCFullYear();
    const m = Math.min(12, Math.max(1, Math.floor(Number(month) || nowVn.getUTCMonth() + 1)));
    return {
      $gte: vnStartOfDayToUtc(y, m - 1, 1),
      $lt: vnStartOfDayToUtc(y, m, 1),
    };
  }

  let y = nowVn.getUTCFullYear();
  let m = nowVn.getUTCMonth() + 1;
  let d = nowVn.getUTCDate();
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
    const [py, pm, pd] = date.trim().split('-').map(Number);
    const check = new Date(Date.UTC(py, pm - 1, pd));
    if (check.getUTCFullYear() === py && check.getUTCMonth() === pm - 1 && check.getUTCDate() === pd) {
      y = py;
      m = pm;
      d = pd;
    }
  }

  if (timeMode === 'day') {
    const start = vnStartOfDayToUtc(y, m - 1, d);
    return { $gte: start, $lt: new Date(start.getTime() + DAY_MS) };
  }

  if (timeMode === 'week') {
    const anchor = new Date(Date.UTC(y, m - 1, d));
    const dow = anchor.getUTCDay();
    const diffToMon = dow === 0 ? -6 : 1 - dow;
    const mon = new Date(anchor.getTime() + diffToMon * DAY_MS);
    const start = vnStartOfDayToUtc(mon.getUTCFullYear(), mon.getUTCMonth(), mon.getUTCDate());
    return { $gte: start, $lt: new Date(start.getTime() + 7 * DAY_MS) };
  }

  return null;
};

export const getAllOrders = async (req, res, next) => {
  try {
    const {
      status = '',
      search = '',
      timeMode = 'all',
      date = '',
      month = '',
      year = '',
      page = 1,
      limit = 10,
    } = req.query || {};

    if (status !== undefined && status !== '') {
      if (typeof status !== 'string' || !VALID_ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Trạng thái lọc đơn hàng không hợp lệ' });
      }
    }

    const baseFilter = {};
    const timeRange = buildOrderTimeRange({ timeMode, date, month, year });
    if (timeRange) {
      baseFilter.createdAt = timeRange;
    }

    const allMatched = await Order.find(baseFilter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    const trimmedSearch = typeof search === 'string' ? search.trim().toLowerCase() : '';
    const cleanedCode = trimmedSearch.replace(/^#/, '');

    const searchedOrders = trimmedSearch
      ? allMatched.filter((order) => {
          const idStr = String(order._id || '').toLowerCase();
          const fullName = String(order.shippingAddress?.fullName || '').toLowerCase();
          const phone = String(order.shippingAddress?.phone || '').toLowerCase();
          const email = String(order.user?.email || '').toLowerCase();
          return (
            idStr.includes(cleanedCode) ||
            fullName.includes(trimmedSearch) ||
            phone.includes(trimmedSearch) ||
            email.includes(trimmedSearch)
          );
        })
      : allMatched;

    const statusCounts = {
      all: searchedOrders.length,
      pending: 0,
      confirmed: 0,
      shipping: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const order of searchedOrders) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, order.status)) {
        statusCounts[order.status] += 1;
      }
    }

    const filteredOrders = status
      ? searchedOrders.filter((order) => order.status === status)
      : searchedOrders;

    const pageNum = Math.max(1, Math.floor(Number(page) || 1));
    const limitNum = Math.min(50, Math.max(1, Math.floor(Number(limit) || 10)));
    const total = filteredOrders.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const safePage = Math.min(pageNum, totalPages);
    const startIdx = (safePage - 1) * limitNum;
    const paginatedOrders = filteredOrders.slice(startIdx, startIdx + limitNum);

    res.status(200).json({
      orders: paginatedOrders,
      pagination: {
        total,
        page: safePage,
        limit: limitNum,
        totalPages,
      },
      statusCounts,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID đơn hàng không hợp lệ' });
    }

    const { status } = req.body || {};
    if (typeof status !== 'string' || !VALID_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Trạng thái đơn hàng không hợp lệ' });
    }

    const allowedSourceStatuses = ALLOWED_SOURCE_STATUSES[status];
    let order = null;

    if (allowedSourceStatuses) {
      const sourceStatusCondition =
        allowedSourceStatuses.length === 1 ? allowedSourceStatuses[0] : { $in: allowedSourceStatuses };
      order = await Order.findOneAndUpdate(
        { _id: req.params.id, status: sourceStatusCondition },
        { $set: { status } },
        { new: true }
      );
    }

    if (!order) {
      const existingOrder = await Order.findById(req.params.id);
      if (!existingOrder) {
        return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
      }
      if (existingOrder.status === 'cancelled' || existingOrder.status === 'completed') {
        return res.status(400).json({ message: 'Không thể thay đổi trạng thái đơn đã hoàn tất hoặc đã hủy' });
      }
      if (existingOrder.status === 'pending' && status === 'shipping') {
        return res.status(400).json({ message: 'Đơn hàng phải được Xác nhận & Đóng hàng trước khi chuyển sang Đang giao' });
      }
      if ((existingOrder.status === 'pending' || existingOrder.status === 'confirmed') && status === 'completed') {
        return res.status(400).json({ message: 'Đơn hàng phải qua trạng thái Đang giao trước khi Hoàn tất' });
      }
      return res.status(400).json({ message: 'Chuyển trạng thái đơn hàng không hợp lệ' });
    }

    if (status === 'cancelled') {
      await restoreOrderStock(order.items);
    }

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};
