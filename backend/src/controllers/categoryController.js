import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Book from '../models/Book.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const lastCategory = await Category.findOne().sort({ order: -1 }).select('order');
    const nextOrder = lastCategory ? (Number(lastCategory.order) || 0) + 1 : 0;

    const category = await Category.create({ name, description, order: nextOrder });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

export const reorderCategories = async (req, res, next) => {
  try {
    const { orderedIds } = req.body || {};
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ message: 'Danh sách thứ tự danh mục không hợp lệ' });
    }

    const bulkOps = [];
    orderedIds.forEach((id, index) => {
      if (mongoose.Types.ObjectId.isValid(id)) {
        bulkOps.push({
          updateOne: {
            filter: { _id: id },
            update: { $set: { order: index } },
          },
        });
      }
    });

    if (bulkOps.length > 0) {
      await Category.bulkWrite(bulkOps);
    }

    const categories = await Category.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }
    res.status(200).json(category);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const bookCount = await Book.countDocuments({ category: req.params.id });
    if (bookCount > 0) {
      return res
        .status(400)
        .json({ message: `Không thể xóa danh mục vì vẫn còn ${bookCount} cuốn sách thuộc danh mục này` });
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }
    res.status(200).json({ message: 'Xóa danh mục thành công' });
  } catch (error) {
    next(error);
  }
};
