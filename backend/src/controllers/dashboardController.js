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
    for (const item of statusAgg) {
      ordersByStatus[item._id] = item.count;
    }

    res.status(200).json({
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      totalBooks,
      totalStock: stockAgg[0]?.totalStock || 0,
      totalUsers,
      ordersByStatus,
    });
  } catch (error) {
    next(error);
  }
};
