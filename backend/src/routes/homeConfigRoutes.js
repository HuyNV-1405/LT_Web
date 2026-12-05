import express from 'express';
import { getHomeConfig, updateHomeConfig } from '../controllers/homeConfigController.js';
import { verifyToken, requireAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getHomeConfig);
router.put('/', verifyToken, requireAdmin, updateHomeConfig);

export default router;
