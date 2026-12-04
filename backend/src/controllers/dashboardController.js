import Book from '../models/Book.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalBooks, totalUsers, stockAgg, revenueAgg, statusAgg] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Book.aggregate([{ $group: { _id: null, totalStock: { $sum: '$stock' } } }]),
      Order.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const ordersByStatus = {
      pending: 0,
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

    res.status(200).json({
      totalRevenue: Number(revenueAgg?.[0]?.totalRevenue) || 0,
      totalBooks: Number(totalBooks) || 0,
      totalStock: Number(stockAgg?.[0]?.totalStock) || 0,
      totalUsers: Number(totalUsers) || 0,
      ordersByStatus,
    });
  } catch (error) {
    next(error);
  }
};
