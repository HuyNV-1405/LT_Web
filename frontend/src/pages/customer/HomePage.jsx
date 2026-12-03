import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Zap,
  Flame,
  BookOpen,
  Sparkles,
  Tag,
  ArrowLeft,
  ArrowRight,
  Info,
} from 'lucide-react';
import api from '../../services/api';
import BookCard from '../../components/book/BookCard';

const HERO_SLIDES = [
  {
    badge: 'BLACK FRIDAY',
    title: 'Thứ 6 đen tối — Săn deal ngập lối',
    highlight: 'ĐỒNG GIẢM TỪ 40%',
    sub: 'Quà tặng cho đơn từ 199K • Freeship 0Đ khi mua từ 2 cuốn',
    bg: 'from-[#1a0405] via-[#6b0f12] to-[#2c0608]',
  },
  {
    badge: 'SÁCH MỚI PHÁT HÀNH',
    title: 'Kì Diệu Mở Ra — Sách Hay Mỗi Ngày',
    highlight: 'CHỈ TỪ 77.000Đ',
    sub: 'Cam kết 100% sách bản quyền chính hãng • Mở hộp kiểm tra khi nhận hàng',
    bg: 'from-[#741314] via-[#991b1b] to-[#450a0a]',
  },
];

const BRANDS = [
  { name: 'Bloom Books', color: 'text-slate-800' },
  { name: 'Daisy Books', color: 'text-rose-700' },
  { name: 'Moon Books', color: 'text-amber-600' },
  { name: 'VanvietBooks', color: 'text-indigo-700' },
  { name: 'Vibooks', color: 'text-emerald-700' },
  { name: 'Người Trẻ Việt', color: 'text-slate-900' },
  { name: 'Asbooks', color: 'text-sky-700' },
];

const HomePage = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [booksRes, catRes] = await Promise.all([
          api.get('/books?limit=12&sort=newest'),
          api.get('/categories'),
        ]);
        setBooks(booksRes.data.books || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const flashSaleBooks = books.slice(0, 6);
  const bestSellerBooks = books.length > 6 ? books.slice(6, 12) : books.slice(0, 6);
  const currentSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="space-y-6">
      {/* KHỐI HERO 3 CỘT GIỐNG ẢNH 1 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Cột trái: Menu dọc danh mục sản phẩm */}
        <aside className="hidden overflow-hidden rounded-md border border-slate-200 bg-white lg:col-span-3 lg:block xl:col-span-2">
          <ul className="divide-y divide-slate-100 text-[13px]">
            <li>
              <Link
                to="/books"
                className="flex items-center gap-2 px-3 py-2.5 font-semibold text-[#222] hover:bg-red-50 hover:text-[#8f191a]"
              >
                <BookOpen className="h-4 w-4 text-[#8f191a]" />
                Tất cả sản phẩm
              </Link>
            </li>
            <li>
              <Link
                to="/books?sort=newest"
                className="flex items-center gap-2 px-3 py-2.5 font-semibold text-[#8f191a] hover:bg-red-50"
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
                SÁCH MỚI PHÁT HÀNH
              </Link>
            </li>
            <li>
              <Link
                to="/books?sort=price_asc"
                className="flex items-center gap-2 px-3 py-2.5 font-medium text-[#333] hover:bg-red-50 hover:text-[#8f191a]"
              >
                <Tag className="h-4 w-4 text-rose-600" />
                Tuyển Tập Sách Giảm Đến 40%
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat._id}>
                <Link
                  to={`/books?category=${cat._id}`}
                  className="flex items-center justify-between px-3 py-2.5 text-[#333] hover:bg-red-50 hover:text-[#8f191a]"
                >
                  <span className="truncate">{cat.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        {/* Cột giữa: Banner chính (Slider) */}
        <div className="relative overflow-hidden rounded-md lg:col-span-6 xl:col-span-7">
          <div
            className={`flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br ${currentSlide.bg} px-8 py-10 text-center text-white`}
          >
            <span className="rounded bg-[#d70018] px-4 py-1 text-sm font-black tracking-widest uppercase shadow">
              {currentSlide.badge}
            </span>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">
              {currentSlide.title}
            </h1>
            <p className="mt-4 rounded-lg border border-white/20 bg-black/25 px-6 py-2.5 text-2xl font-black text-[#facc15] sm:text-4xl">
              {currentSlide.highlight}
            </p>
            <p className="mt-4 max-w-lg text-xs text-white/90 sm:text-sm">{currentSlide.sub}</p>
            <Link
              to="/books"
              className="mt-6 rounded bg-[#d70018] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#b50014]"
            >
              Mua ngay →
            </Link>
          </div>

          <button
            onClick={() => setSlideIdx((i) => (i === 0 ? HERO_SLIDES.length - 1 : i - 1))}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
            aria-label="Slide trước"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
            aria-label="Slide sau"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Cột phải: 2 banner nhỏ xếp chồng giống ảnh 1 */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-1">
          <Link
            to="/books"
            className="flex flex-col justify-center rounded-md bg-gradient-to-br from-[#3b0708] via-[#8f191a] to-[#1f0405] p-5 text-center text-white transition hover:brightness-110"
          >
            <p className="text-base font-extrabold uppercase tracking-wide">QUÀ TẶNG ĐỘC QUYỀN</p>
            <span className="mx-auto mt-2 rounded bg-[#d70018] px-3 py-0.5 text-[11px] font-bold">
              ĐƠN HÀNG TỪ 199K
            </span>
            <p className="mt-2 text-xs text-white/80">Tặng Bookmark bồi cứng & Sticker phủ nhũ</p>
          </Link>

          <Link
            to="/books?sort=price_asc"
            className="flex flex-col justify-center rounded-md bg-gradient-to-br from-[#1f0405] via-[#741314] to-[#991b1b] p-5 text-center text-white transition hover:brightness-110"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">ĐỒNG GIẢM TỪ</p>
            <p className="mt-1 text-3xl font-black text-[#facc15]">40%</p>
            <p className="mt-1 text-xs text-white/85">Toàn bộ sách nổi bật trong tháng</p>
          </Link>
        </div>
      </section>

      {/* KHỐI FLASH SALE NỀN ĐỎ ĐÔ #8f191a GIỐNG ẢNH 2 */}
      <section className="rounded-lg bg-[#8f191a] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="flex items-center gap-1 text-xl font-black italic tracking-wide text-white">
              FL<Zap className="h-5 w-5 fill-[#facc15] text-[#facc15]" />SH SALE
            </h2>
            <Link
              to="/books"
              className="flex items-center gap-1.5 rounded bg-white px-5 py-1.5 text-xs font-semibold text-[#222] hover:bg-slate-100"
            >
              Xem tất cả <Info className="h-3.5 w-3.5 text-slate-500" />
            </Link>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              to="/books"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#8f191a] hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              to="/books"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#8f191a] hover:bg-slate-100"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-white/80">Đang tải danh sách sách...</p>
        ) : flashSaleBooks.length === 0 ? (
          <p className="rounded bg-white/10 py-8 text-center text-sm text-white">
            Chưa có sách trong hệ thống. Hãy chạy <code>npm run seed</code> ở thư mục backend.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {flashSaleBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* KHỐI SẢN PHẨM BÁN CHẠY GIỐNG ẢNH 3 */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold uppercase text-[#8f191a]">
            <Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
            SẢN PHẨM BÁN CHẠY
          </h2>
          <Link to="/books" className="text-xs font-semibold text-[#8f191a] hover:underline">
            Xem tất cả →
          </Link>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">Đang tải...</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {bestSellerBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* KHỐI THƯƠNG HIỆU NỔI BẬT GIỐNG ẢNH 3 */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold uppercase text-[#8f191a]">
          <BookOpen className="h-5 w-5 text-[#8f191a]" />
          THƯƠNG HIỆU NỔI BẬT
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {BRANDS.map((b) => (
            <Link
              key={b.name}
              to="/books"
              className="flex h-16 items-center justify-center rounded border border-slate-100 bg-slate-50/70 px-3 text-center text-sm font-bold transition hover:border-[#8f191a] hover:bg-white"
            >
              <span className={b.color}>{b.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
