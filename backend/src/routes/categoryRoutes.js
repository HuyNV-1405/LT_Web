import express from 'express';
import {
  getCategories,
  createCategory,
  reorderCategories,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { verifyToken, requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', verifyToken, requireAdmin, createCategory);
router.patch('/reorder', verifyToken, requireAdmin, reorderCategories);
router.put('/:id', verifyToken, requireAdmin, updateCategory);
router.delete('/:id', verifyToken, requireAdmin, deleteCategory);

export default router;
