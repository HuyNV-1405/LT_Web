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

const DEFAULT_HERO_SLIDES = [
  {
    imageUrl: '/images/banners/main-1.jpg',
    badge: 'BLACK FRIDAY',
    title: 'Thứ 6 đen tối — Săn deal ngập lối',
    highlight: 'ĐỒNG GIẢM TỪ 40%',
    sub: 'Quà tặng cho đơn từ 199K • Freeship 0Đ khi mua từ 2 cuốn',
    link: '/books',
  },
];

const DEFAULT_SIDE_TOP = {
  imageUrl: '/images/banners/side-top.jpg',
  title: 'QUÀ TẶNG ĐỘC QUYỀN',
  badge: 'ĐƠN HÀNG TỪ 199K',
  sub: 'Tặng Bookmark bồi cứng & Sticker phủ nhũ',
  link: '/books',
};

const DEFAULT_SIDE_BOTTOM = {
  imageUrl: '/images/banners/side-bottom.jpg',
  title: 'ĐỒNG GIẢM TỪ',
  highlight: '40%',
  sub: 'Toàn bộ sách nổi bật trong tháng',
  link: '/books?sort=price_asc',
};

const SLIDE_GRADIENTS = [
  'from-[#1a0405] via-[#6b0f12] to-[#2c0608]',
  'from-[#741314] via-[#991b1b] to-[#450a0a]',
  'from-[#2c0608] via-[#8f191a] to-[#1a0405]',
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

const PAGE_SIZE = 6;

const CategoryBooksSection = ({ category, books }) => {
  const [offset, setOffset] = useState(0);
  const maxOffset = Math.max(0, books.length - PAGE_SIZE);
  const visibleBooks = books.slice(offset, offset + PAGE_SIZE);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold uppercase text-[#8f191a]">
          <BookOpen className="h-5 w-5 text-[#8f191a]" />
          {category.name}
        </h2>
        <div className="flex items-center gap-3">
          {books.length > PAGE_SIZE && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={offset <= 0}
                onClick={() => setOffset((prev) => Math.max(0, prev - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#8f191a] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label={`${category.name} trước`}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={offset >= maxOffset}
                onClick={() => setOffset((prev) => Math.min(maxOffset, prev + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#8f191a] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label={`${category.name} tiếp`}
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
          <Link
            to={`/books?category=${category._id}`}
            className="text-xs font-semibold text-[#8f191a] hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {visibleBooks.map((book) => (
          <BookCard key={book._id} book={book} />
        ))}
      </div>
    </section>
  );
};

const HomePage = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [homeConfig, setHomeConfig] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [flashOffset, setFlashOffset] = useState(0);
  const [bestOffset, setBestOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [booksRes, catRes, configRes] = await Promise.all([
          api.get('/books?limit=100&sort=newest'),
          api.get('/categories'),
          api.get('/home-config').catch(() => ({ data: null })),
        ]);
        setBooks(booksRes.data.books || []);
        setCategories(catRes.data || []);
        setHomeConfig(configRes.data || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const heroSlides =
    Array.isArray(homeConfig?.mainBanners) && homeConfig.mainBanners.length > 0
      ? homeConfig.mainBanners
      : DEFAULT_HERO_SLIDES;
  const sideTop = homeConfig?.sideBannerTop || DEFAULT_SIDE_TOP;
  const sideBottom = homeConfig?.sideBannerBottom || DEFAULT_SIDE_BOTTOM;

  const safeSlideIdx = slideIdx % heroSlides.length;
  const currentSlide = heroSlides[safeSlideIdx] || DEFAULT_HERO_SLIDES[0];

  const flashSaleBooks =
    homeConfig?.flashSaleBooks?.length > 0 ? homeConfig.flashSaleBooks : books.slice(0, 6);
  const bestSellerBooks =
    homeConfig?.bestSellerBooks?.length > 0
      ? homeConfig.bestSellerBooks
      : books.length > 6
        ? books.slice(6, 12)
        : books.slice(0, 6);

  const maxFlashOffset = Math.max(0, flashSaleBooks.length - PAGE_SIZE);
  const maxBestOffset = Math.max(0, bestSellerBooks.length - PAGE_SIZE);

  const visibleFlashBooks = flashSaleBooks.slice(flashOffset, flashOffset + PAGE_SIZE);
  const visibleBestBooks = bestSellerBooks.slice(bestOffset, bestOffset + PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* KHỐI HERO 3 CỘT */}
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
        <div className="relative overflow-hidden rounded-md bg-[#160405] lg:col-span-6 lg:h-[460px] xl:col-span-7">
          {currentSlide.imageUrl ? (
            <Link to={currentSlide.link || '/books'} className="block h-full w-full">
              <img
                src={currentSlide.imageUrl}
                alt={currentSlide.title || 'Banner chính'}
                className="h-full w-full object-cover"
              />
            </Link>
          ) : (
            <div
              className={`flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br ${
                SLIDE_GRADIENTS[safeSlideIdx % SLIDE_GRADIENTS.length]
              } px-8 py-10 text-center text-white`}
            >
              {currentSlide.badge && (
                <span className="rounded bg-[#d70018] px-4 py-1 text-sm font-black tracking-widest uppercase shadow">
                  {currentSlide.badge}
                </span>
              )}
              {currentSlide.title && (
                <h1 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">
                  {currentSlide.title}
                </h1>
              )}
              {currentSlide.highlight && (
                <p className="mt-4 rounded-lg border border-white/20 bg-black/25 px-6 py-2.5 text-2xl font-black text-[#facc15] sm:text-4xl">
                  {currentSlide.highlight}
                </p>
              )}
              {currentSlide.sub && (
                <p className="mt-4 max-w-lg text-xs text-white/90 sm:text-sm">{currentSlide.sub}</p>
              )}
              <Link
                to={currentSlide.link || '/books'}
                className="mt-6 rounded bg-[#d70018] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#b50014]"
              >
                Mua ngay →
              </Link>
            </div>
          )}

          {heroSlides.length > 1 && (
            <>
              <button
                onClick={() =>
                  setSlideIdx((i) => (i === 0 ? heroSlides.length - 1 : i - 1))
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
                aria-label="Slide trước"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setSlideIdx((i) => (i + 1) % heroSlides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
                aria-label="Slide sau"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Cột phải: 2 banner nhỏ xếp chồng */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:h-[460px] lg:grid-cols-1 lg:grid-rows-2">
          {sideTop.imageUrl ? (
            <Link
              to={sideTop.link || '/books'}
              className="block h-full w-full overflow-hidden rounded-md bg-[#160405] transition hover:brightness-105"
            >
              <img
                src={sideTop.imageUrl}
                alt={sideTop.title || 'Banner khuyến mãi 1'}
                className="h-full w-full object-cover"
              />
            </Link>
          ) : (
            <Link
              to={sideTop.link || '/books'}
              className="flex flex-col justify-center rounded-md bg-gradient-to-br from-[#3b0708] via-[#8f191a] to-[#1f0405] p-5 text-center text-white transition hover:brightness-110"
            >
              <p className="text-base font-extrabold uppercase tracking-wide">{sideTop.title}</p>
              {sideTop.badge && (
                <span className="mx-auto mt-2 rounded bg-[#d70018] px-3 py-0.5 text-[11px] font-bold">
                  {sideTop.badge}
                </span>
              )}
              {sideTop.sub && <p className="mt-2 text-xs text-white/80">{sideTop.sub}</p>}
            </Link>
          )}

          {sideBottom.imageUrl ? (
            <Link
              to={sideBottom.link || '/books?sort=price_asc'}
              className="block h-full w-full overflow-hidden rounded-md bg-[#160405] transition hover:brightness-105"
            >
              <img
                src={sideBottom.imageUrl}
                alt={sideBottom.title || 'Banner khuyến mãi 2'}
                className="h-full w-full object-cover"
              />
            </Link>
          ) : (
            <Link
              to={sideBottom.link || '/books?sort=price_asc'}
              className="flex flex-col justify-center rounded-md bg-gradient-to-br from-[#1f0405] via-[#741314] to-[#991b1b] p-5 text-center text-white transition hover:brightness-110"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                {sideBottom.title}
              </p>
              {sideBottom.highlight && (
                <p className="mt-1 text-3xl font-black text-[#facc15]">{sideBottom.highlight}</p>
              )}
              {sideBottom.sub && <p className="mt-1 text-xs text-white/85">{sideBottom.sub}</p>}
            </Link>
          )}
        </div>
      </section>

      {/* KHỐI FLASH SALE NỀN ĐỎ ĐÔ #8f191a (TỐI ĐA 10 SP, TRƯỢT QUA LẠI) */}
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={flashOffset <= 0}
              onClick={() => setFlashOffset((prev) => Math.max(0, prev - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#8f191a] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Flash Sale trước"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={flashOffset >= maxFlashOffset}
              onClick={() => setFlashOffset((prev) => Math.min(maxFlashOffset, prev + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#8f191a] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Flash Sale tiếp"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-white/80">Đang tải danh sách sách...</p>
        ) : visibleFlashBooks.length === 0 ? (
          <p className="rounded bg-white/10 py-8 text-center text-sm text-white">
            Chưa có sách trong hệ thống. Hãy chạy <code>npm run seed</code> ở thư mục backend.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {visibleFlashBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* KHỐI SẢN PHẨM BÁN CHẠY (TỐI ĐA 10 SP, TRƯỢT QUA LẠI) */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold uppercase text-[#8f191a]">
            <Flame className="h-5 w-5 fill-orange-500 text-orange-500" />
            SẢN PHẨM BÁN CHẠY
          </h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={bestOffset <= 0}
                onClick={() => setBestOffset((prev) => Math.max(0, prev - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#8f191a] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Sản phẩm bán chạy trước"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={bestOffset >= maxBestOffset}
                onClick={() => setBestOffset((prev) => Math.min(maxBestOffset, prev + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#8f191a] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Sản phẩm bán chạy tiếp"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <Link to="/books" className="text-xs font-semibold text-[#8f191a] hover:underline">
              Xem tất cả →
            </Link>
          </div>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">Đang tải...</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {visibleBestBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* CÁC KHỐI SÁCH THEO TỪNG DANH MỤC (THEO THỨ TỰ ADMIN ĐÃ SẮP XẾP) */}
      {!loading &&
        categories.map((cat) => {
          const catBooks = books.filter(
            (b) => String(b.category?._id || b.category) === String(cat._id)
          );
          if (catBooks.length === 0) return null;
          return <CategoryBooksSection key={cat._id} category={cat} books={catBooks} />;
        })}

      {/* KHỐI THƯƠNG HIỆU NỔI BẬT */}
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
