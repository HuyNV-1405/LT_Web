import mongoose from 'mongoose';
import HomeConfig from '../models/HomeConfig.js';
import Book from '../models/Book.js';

const MAX_FEATURED_BOOKS = 10;
const MAX_MAIN_BANNERS = 5;

const getOrCreateConfig = async () => {
  let config = await HomeConfig.findOne({ key: 'main' });
  if (!config) {
    config = await HomeConfig.create({ key: 'main' });
  }
  return config;
};

const populateConfig = (query) =>
  query
    .populate({ path: 'flashSaleBooks', populate: { path: 'category', select: 'name' } })
    .populate({ path: 'bestSellerBooks', populate: { path: 'category', select: 'name' } });

const sanitizeBookIds = async (rawIds, fieldLabel) => {
  if (!Array.isArray(rawIds)) {
    throw Object.assign(new Error(`${fieldLabel} phải là một danh sách`), { statusCode: 400 });
  }

  const uniqueIds = [];
  const seen = new Set();

  for (const rawId of rawIds) {
    const id = typeof rawId === 'object' && rawId !== null ? String(rawId._id || '') : String(rawId || '');
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw Object.assign(new Error(`ID sách không hợp lệ trong ${fieldLabel}`), { statusCode: 400 });
    }
    if (!seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  if (uniqueIds.length > MAX_FEATURED_BOOKS) {
    throw Object.assign(
      new Error(`${fieldLabel} chỉ được chọn tối đa ${MAX_FEATURED_BOOKS} sản phẩm`),
      { statusCode: 400 }
    );
  }

  if (uniqueIds.length > 0) {
    const existingBooks = await Book.find({ _id: { $in: uniqueIds } }).select('_id');
    const existingSet = new Set(existingBooks.map((b) => String(b._id)));
    return uniqueIds.filter((id) => existingSet.has(id));
  }

  return [];
};

const sanitizeBannerItem = (item = {}, fallbackLink = '/books') => ({
  imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '',
  badge: typeof item.badge === 'string' ? item.badge.trim() : '',
  title: typeof item.title === 'string' ? item.title.trim() : '',
  highlight: typeof item.highlight === 'string' ? item.highlight.trim() : '',
  sub: typeof item.sub === 'string' ? item.sub.trim() : '',
  link: typeof item.link === 'string' && item.link.trim() ? item.link.trim() : fallbackLink,
});

const ensureDefaultFeaturedBooks = async (config) => {
  const needFlash = !config.flashSaleBooks || config.flashSaleBooks.length === 0;
  const needBest = !config.bestSellerBooks || config.bestSellerBooks.length === 0;
  if (!needFlash && !needBest) return;

  const latestBooks = await Book.find().sort({ createdAt: -1 }).limit(12).select('_id');
  if (latestBooks.length === 0) return;

  if (needFlash) {
    config.flashSaleBooks = latestBooks.slice(0, 6).map((b) => b._id);
  }
  if (needBest) {
    const bestSlice = latestBooks.length > 6 ? latestBooks.slice(6, 12) : latestBooks.slice(0, 6);
    config.bestSellerBooks = bestSlice.map((b) => b._id);
  }
  await config.save();
};

export const getHomeConfig = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig();
    await ensureDefaultFeaturedBooks(config);
    const populated = await populateConfig(HomeConfig.findOne({ key: 'main' }));

    // Lọc bỏ các sách đã bị xóa khỏi DB nếu còn sót tham chiếu null
    const data = populated.toObject();
    data.flashSaleBooks = (data.flashSaleBooks || []).filter(Boolean);
    data.bestSellerBooks = (data.bestSellerBooks || []).filter(Boolean);

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

export const updateHomeConfig = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig();
    const { mainBanners, sideBannerTop, sideBannerBottom, flashSaleBooks, bestSellerBooks } =
      req.body || {};

    if (mainBanners !== undefined) {
      if (!Array.isArray(mainBanners) || mainBanners.length === 0) {
        return res.status(400).json({ message: 'Cần có ít nhất 1 banner chính' });
      }
      if (mainBanners.length > MAX_MAIN_BANNERS) {
        return res
          .status(400)
          .json({ message: `Banner chính chỉ hỗ trợ tối đa ${MAX_MAIN_BANNERS} slide` });
      }
      config.mainBanners = mainBanners.map((b) => sanitizeBannerItem(b, '/books'));
    }

    if (sideBannerTop !== undefined && typeof sideBannerTop === 'object') {
      config.sideBannerTop = sanitizeBannerItem(sideBannerTop, '/books');
    }

    if (sideBannerBottom !== undefined && typeof sideBannerBottom === 'object') {
      config.sideBannerBottom = sanitizeBannerItem(sideBannerBottom, '/books?sort=price_asc');
    }

    if (flashSaleBooks !== undefined) {
      config.flashSaleBooks = await sanitizeBookIds(flashSaleBooks, 'Flash Sale');
    }

    if (bestSellerBooks !== undefined) {
      config.bestSellerBooks = await sanitizeBookIds(bestSellerBooks, 'Sản phẩm bán chạy');
    }

    await config.save();
    const populated = await populateConfig(HomeConfig.findById(config._id));

    const data = populated.toObject();
    data.flashSaleBooks = (data.flashSaleBooks || []).filter(Boolean);
    data.bestSellerBooks = (data.bestSellerBooks || []).filter(Boolean);

    res.status(200).json({
      message: 'Cập nhật giao diện trang chủ thành công',
      config: data,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
};
