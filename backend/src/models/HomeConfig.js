import mongoose from 'mongoose';

const mainBannerSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, default: '', trim: true },
    badge: { type: String, default: '', trim: true },
    title: { type: String, default: '', trim: true },
    highlight: { type: String, default: '', trim: true },
    sub: { type: String, default: '', trim: true },
    link: { type: String, default: '/books', trim: true },
  },
  { _id: false }
);

const sideBannerSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, default: '', trim: true },
    badge: { type: String, default: '', trim: true },
    title: { type: String, default: '', trim: true },
    highlight: { type: String, default: '', trim: true },
    sub: { type: String, default: '', trim: true },
    link: { type: String, default: '/books', trim: true },
  },
  { _id: false }
);

const homeConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    mainBanners: {
      type: [mainBannerSchema],
      default: [
        {
          imageUrl: '',
          badge: 'BLACK FRIDAY',
          title: 'Thứ 6 đen tối — Săn deal ngập lối',
          highlight: 'ĐỒNG GIẢM TỪ 40%',
          sub: 'Quà tặng cho đơn từ 199K • Freeship 0Đ khi mua từ 2 cuốn',
          link: '/books',
        },
        {
          imageUrl: '',
          badge: 'SÁCH MỚI PHÁT HÀNH',
          title: 'Kì Diệu Mở Ra — Sách Hay Mỗi Ngày',
          highlight: 'CHỈ TỪ 77.000Đ',
          sub: 'Cam kết 100% sách bản quyền chính hãng • Mở hộp kiểm tra khi nhận hàng',
          link: '/books?sort=newest',
        },
      ],
    },
    sideBannerTop: {
      type: sideBannerSchema,
      default: {
        imageUrl: '',
        title: 'QUÀ TẶNG ĐỘC QUYỀN',
        badge: 'ĐƠN HÀNG TỪ 199K',
        highlight: '',
        sub: 'Tặng Bookmark bồi cứng & Sticker phủ nhũ',
        link: '/books',
      },
    },
    sideBannerBottom: {
      type: sideBannerSchema,
      default: {
        imageUrl: '',
        title: 'ĐỒNG GIẢM TỪ',
        badge: '',
        highlight: '40%',
        sub: 'Toàn bộ sách nổi bật trong tháng',
        link: '/books?sort=price_asc',
      },
    },
    flashSaleBooks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
      },
    ],
    bestSellerBooks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
      },
    ],
  },
  { timestamps: true }
);

const HomeConfig = mongoose.model('HomeConfig', homeConfigSchema);
export default HomeConfig;
