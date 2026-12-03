import Order from '../models/Order.js';
import Book from '../models/Book.js';

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod = 'COD' } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Giỏ hàng trống' });
    }

    const orderItems = [];
    let totalPrice = 0;

    for (const item of items) {
      const book = await Book.findById(item.book);
      if (!book) {
        return res.status(404).json({ message: `Không tìm thấy sách với ID: ${item.book}` });
      }
      const qty = Number(item.quantity);
      if (qty < 1 || book.stock < qty) {
        return res.status(400).json({
          message: `Sách "${book.title}" chỉ còn ${book.stock} cuốn trong kho`,
        });
      }
      orderItems.push({
        book: book._id,
        title: book.title,
        price: book.price,
        quantity: qty,
        image: book.image,
      });
      totalPrice += book.price * qty;
    }

    for (const item of orderItems) {
      await Book.findByIdAndUpdate(item.book, { $inc: { stock: -item.quantity } });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
    });

    res.status(201).json(order);
  } catch (error) {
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
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Chỉ có thể hủy đơn khi đang ở trạng thái Chờ xác nhận' });
    }

    order.status = 'cancelled';
    await order.save();

    for (const item of order.items) {
      await Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } });
    }

    res.status(200).json({ message: 'Đã hủy đơn hàng và hoàn lại tồn kho', order });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'shipping', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Trạng thái đơn hàng không hợp lệ' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }

    const previousStatus = order.status;
    if (previousStatus === 'cancelled' || previousStatus === 'completed') {
      return res.status(400).json({ message: 'Không thể thay đổi trạng thái đơn đã hoàn tất hoặc đã hủy' });
    }

    order.status = status;
    await order.save();

    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      for (const item of order.items) {
        await Book.findByIdAndUpdate(item.book, { $inc: { stock: item.quantity } });
      }
    }

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};
