import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Flame,
  Image as ImageIcon,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import api from '../../services/api';

const MAX_BOOKS = 10;
const MAX_MAIN_BANNERS = 5;
const FALLBACK_BOOK_IMG = 'https://placehold.co/60x60/f8fafc/8f191a?text=PB';

const EMPTY_BANNER = {
  imageUrl: '',
  badge: '',
  title: '',
  highlight: '',
  sub: '',
  link: '/books',
};

// Đọc file ảnh từ máy và nén nhẹ giữ độ nét để lưu mượt vào MongoDB
const readAndCompressImage = (file, maxWidth = 1400) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn file ảnh hợp lệ (JPG, PNG, WEBP...)'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Ảnh vượt quá 10MB, vui lòng chọn ảnh nhỏ hơn'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('File ảnh không hợp lệ'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, 0.85);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const BannerDropzone = ({ imageUrl, onChangeImage, onError, maxWidth = 1400, heightCls = 'h-44' }) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const processFile = async (file) => {
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file, maxWidth);
      onChangeImage(compressed);
    } catch (err) {
      onError?.(err.message || 'Tải ảnh lên thất bại');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    processFile(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          processFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {imageUrl ? (
        <div className="group relative overflow-hidden rounded-md border border-slate-200 bg-slate-100">
          <img src={imageUrl} alt="Banner preview" className={`${heightCls} w-full object-cover`} />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/45 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded bg-white px-3 py-1.5 text-xs font-bold text-[#222] shadow hover:bg-slate-100"
            >
              <Upload className="h-3.5 w-3.5" />
              Đổi ảnh khác
            </button>
            <button
              type="button"
              onClick={() => onChangeImage('')}
              className="inline-flex items-center gap-1 rounded bg-[#d70018] px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-[#b50014]"
            >
              <X className="h-3.5 w-3.5" />
              Xóa ảnh
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex ${heightCls} cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-4 text-center transition ${
            dragging
              ? 'border-[#8f191a] bg-red-50/70'
              : 'border-slate-300 bg-slate-50 hover:border-[#8f191a] hover:bg-red-50/30'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-[#8f191a]">
            <Upload className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-[#222]">
            Kéo thả ảnh vào đây hoặc <span className="text-[#8f191a] underline">chọn từ máy tính</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Hỗ trợ JPG, PNG, WEBP (tối đa 10MB)</p>
        </div>
      )}
    </div>
  );
};

const FeaturedBookManager = ({
  title,
  subtitle,
  selectedIds,
  allBooks,
  onChangeIds,
}) => {
  const [search, setSearch] = useState('');

  const bookMap = useMemo(() => {
    const map = new Map();
    for (const b of allBooks) map.set(b._id, b);
    return map;
  }, [allBooks]);

  const selectedBooks = selectedIds.map((id) => bookMap.get(id)).filter(Boolean);
  const selectedSet = new Set(selectedIds);
  const isFull = selectedIds.length >= MAX_BOOKS;

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allBooks.filter((b) => {
      if (!q) return true;
      return (
        b.title?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.category?.name?.toLowerCase().includes(q)
      );
    });
  }, [allBooks, search]);

  const handleAdd = (bookId) => {
    if (isFull || selectedSet.has(bookId)) return;
    onChangeIds([...selectedIds, bookId]);
  };

  const handleRemove = (index) => {
    onChangeIds(selectedIds.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= selectedIds.length) return;
    const next = [...selectedIds];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeIds(next);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Cột trái: Danh sách đang hiển thị trên trang chủ */}
      <div className="rounded-md border border-slate-200 bg-white p-4 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-extrabold uppercase text-[#8f191a]">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isFull ? 'bg-rose-100 text-[#d70018]' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {selectedIds.length} / {MAX_BOOKS} sản phẩm
          </span>
        </div>

        {selectedBooks.length === 0 ? (
          <div className="rounded border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">
            Chưa chọn sản phẩm nào. Nếu để trống, Trang chủ sẽ tự hiển thị sách mặc định. Hãy chọn
            sách từ kho bên phải để thêm vào mục này.
          </div>
        ) : (
          <div className="space-y-3">
            {selectedBooks.map((book, index) => (
              <div
                key={book._id}
                className="flex flex-col gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-3 sm:flex-row sm:items-center"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8f191a] text-xs font-bold text-white">
                  {index + 1}
                </span>

                <img
                  src={book.image || FALLBACK_BOOK_IMG}
                  alt={book.title}
                  className="h-12 w-10 shrink-0 rounded border border-slate-200 object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#222]">{book.title}</p>
                  <p className="mt-0.5 text-xs font-bold text-[#d70018]">
                    {Number(book.price || 0).toLocaleString('vi-VN')}đ
                    <span className="ml-2 font-normal text-slate-500">• Kho: {book.stock}</span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMove(index, -1)}
                    className="rounded border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                    title="Đưa lên"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === selectedBooks.length - 1}
                    onClick={() => handleMove(index, 1)}
                    className="rounded border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                    title="Đưa xuống"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="rounded border border-rose-200 bg-rose-50 p-1.5 text-[#d70018] hover:bg-rose-100"
                    title="Gỡ khỏi danh sách"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cột phải: Kho sách để chọn thêm */}
      <div className="rounded-md border border-slate-200 bg-white p-4 lg:col-span-5">
        <h3 className="text-sm font-bold uppercase text-[#222]">Chọn sách từ kho</h3>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên sách, tác giả, danh mục..."
            className="w-full rounded border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-[#8f191a] focus:outline-none"
          />
        </div>

        <div className="mt-3 max-h-[480px] space-y-2 overflow-y-auto pr-1">
          {filteredCatalog.map((book) => {
            const added = selectedSet.has(book._id);
            return (
              <div
                key={book._id}
                className="flex items-center justify-between gap-2 rounded border border-slate-100 p-2 hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={book.image || FALLBACK_BOOK_IMG}
                    alt={book.title}
                    className="h-10 w-8 shrink-0 rounded border border-slate-200 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#222]">{book.title}</p>
                    <p className="text-[11px] font-bold text-[#d70018]">
                      {Number(book.price || 0).toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={added || isFull}
                  onClick={() => handleAdd(book._id)}
                  className={`shrink-0 rounded px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                    added
                      ? 'bg-emerald-50 text-emerald-700'
                      : isFull
                        ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                        : 'bg-[#8f191a] text-white hover:bg-[#741314]'
                  }`}
                >
                  {added ? 'Đã chọn' : '+ Thêm'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const AdminHomeConfigPage = () => {
  const [activeTab, setActiveTab] = useState('banners');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [allBooks, setAllBooks] = useState([]);
  const [mainBanners, setMainBanners] = useState([]);
  const [sideBannerTop, setSideBannerTop] = useState(EMPTY_BANNER);
  const [sideBannerBottom, setSideBannerBottom] = useState(EMPTY_BANNER);
  const [flashSaleIds, setFlashSaleIds] = useState([]);
  const [bestSellerIds, setBestSellerIds] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [configRes, booksRes] = await Promise.all([
          api.get('/home-config'),
          api.get('/books?limit=100'),
        ]);
        const cfg = configRes.data || {};
        setAllBooks(booksRes.data?.books || []);
        setMainBanners(
          Array.isArray(cfg.mainBanners) && cfg.mainBanners.length > 0
            ? cfg.mainBanners
            : [EMPTY_BANNER]
        );
        setSideBannerTop({ ...EMPTY_BANNER, ...(cfg.sideBannerTop || {}) });
        setSideBannerBottom({ ...EMPTY_BANNER, ...(cfg.sideBannerBottom || {}) });
        setFlashSaleIds((cfg.flashSaleBooks || []).map((b) => b._id));
        setBestSellerIds((cfg.bestSellerBooks || []).map((b) => b._id));
      } catch (err) {
        setMessage({
          type: 'error',
          text: err.response?.data?.message || 'Không thể tải cấu hình trang chủ',
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.put('/home-config', {
        mainBanners,
        sideBannerTop,
        sideBannerBottom,
        flashSaleBooks: flashSaleIds,
        bestSellerBooks: bestSellerIds,
      });
      setMessage({
        type: 'success',
        text: data.message || 'Đã lưu cấu hình giao diện trang chủ!',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Lưu cấu hình thất bại',
      });
    } finally {
      setSaving(false);
    }
  };

  const updateMainBannerImage = (idx, imageUrl) => {
    setMainBanners((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, imageUrl } : item))
    );
  };

  const addMainBanner = () => {
    if (mainBanners.length >= MAX_MAIN_BANNERS) return;
    setMainBanners((prev) => [...prev, { ...EMPTY_BANNER }]);
  };

  const removeMainBanner = (idx) => {
    if (mainBanners.length <= 1) return;
    setMainBanners((prev) => prev.filter((_, i) => i !== idx));
  };

  if (loading) {
    return (
      <div className="rounded-md border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Đang tải cấu hình giao diện trang chủ...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header + Nút lưu */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">
          Giao diện Trang chủ
        </h1>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded bg-[#d70018] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#b50014] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </div>

      {message.text && (
        <div
          className={`rounded-md border px-4 py-3 text-xs font-semibold ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-[#d70018]'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* 3 Tab con */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('banners')}
          className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-bold uppercase transition ${
            activeTab === 'banners'
              ? 'bg-[#8f191a] text-white'
              : 'bg-white text-slate-700 hover:bg-red-50 hover:text-[#8f191a]'
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          3 Banner Trang chủ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('flashSale')}
          className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-bold uppercase transition ${
            activeTab === 'flashSale'
              ? 'bg-[#8f191a] text-white'
              : 'bg-white text-slate-700 hover:bg-red-50 hover:text-[#8f191a]'
          }`}
        >
          <Zap className="h-4 w-4" />
          Flash Sale ({flashSaleIds.length}/{MAX_BOOKS})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bestSeller')}
          className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-bold uppercase transition ${
            activeTab === 'bestSeller'
              ? 'bg-[#8f191a] text-white'
              : 'bg-white text-slate-700 hover:bg-red-50 hover:text-[#8f191a]'
          }`}
        >
          <Flame className="h-4 w-4" />
          Sản phẩm bán chạy ({bestSellerIds.length}/{MAX_BOOKS})
        </button>
      </div>

      {/* TAB 1: KÉO THẢ / TẢI ẢNH CHO 3 BANNER CHÍNH */}
      {activeTab === 'banners' && (
        <div className="space-y-5">
          {/* 1. Banner lớn giữa (Slider) */}
          <div className="rounded-md border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold uppercase text-[#8f191a]">
                  1. Ảnh Banner chính giữa (Slider)
                </h2>
                <p className="text-xs text-slate-500">
                  Kéo thả hoặc chọn ảnh từ máy tính (tối đa {MAX_MAIN_BANNERS} slide). Sau khi chọn
                  xong bấm <strong>Lưu thay đổi</strong> ở góc trên.
                </p>
              </div>
              <button
                type="button"
                disabled={mainBanners.length >= MAX_MAIN_BANNERS}
                onClick={addMainBanner}
                className="inline-flex items-center gap-1.5 rounded bg-[#8f191a] px-3 py-1.5 text-xs font-bold uppercase text-white hover:bg-[#741314] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm slide ({mainBanners.length}/{MAX_MAIN_BANNERS})
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {mainBanners.map((slide, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-slate-200 bg-white p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-[#8f191a]">
                      Slide #{idx + 1}
                    </span>
                    {mainBanners.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMainBanner(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#d70018] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Xóa slide
                      </button>
                    )}
                  </div>

                  <BannerDropzone
                    imageUrl={slide.imageUrl}
                    maxWidth={1400}
                    heightCls="h-44"
                    onChangeImage={(url) => updateMainBannerImage(idx, url)}
                    onError={(text) => setMessage({ type: 'error', text })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 2 & 3. Hai banner nhỏ bên phải */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-base font-extrabold uppercase text-[#8f191a]">
                2. Ảnh Banner nhỏ góc trên phải
              </h2>
              <BannerDropzone
                imageUrl={sideBannerTop.imageUrl}
                maxWidth={800}
                heightCls="h-44"
                onChangeImage={(imageUrl) => setSideBannerTop({ ...sideBannerTop, imageUrl })}
                onError={(text) => setMessage({ type: 'error', text })}
              />
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-base font-extrabold uppercase text-[#8f191a]">
                3. Ảnh Banner nhỏ góc dưới phải
              </h2>
              <BannerDropzone
                imageUrl={sideBannerBottom.imageUrl}
                maxWidth={800}
                heightCls="h-44"
                onChangeImage={(imageUrl) =>
                  setSideBannerBottom({ ...sideBannerBottom, imageUrl })
                }
                onError={(text) => setMessage({ type: 'error', text })}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FLASH SALE (TỐI ĐA 10) */}
      {activeTab === 'flashSale' && (
        <FeaturedBookManager
          title="Danh sách Flash Sale"
          subtitle="Chọn, thay thế hoặc sắp xếp tối đa 10 cuốn sách hiển thị trong khung Flash Sale"
          selectedIds={flashSaleIds}
          allBooks={allBooks}
          onChangeIds={setFlashSaleIds}
        />
      )}

      {/* TAB 3: SẢN PHẨM BÁN CHẠY (TỐI ĐA 10) */}
      {activeTab === 'bestSeller' && (
        <FeaturedBookManager
          title="Danh sách Sản phẩm bán chạy"
          subtitle="Chọn, thay thế hoặc sắp xếp tối đa 10 cuốn sách hiển thị trong mục Sản phẩm bán chạy"
          selectedIds={bestSellerIds}
          allBooks={allBooks}
          onChangeIds={setBestSellerIds}
        />
      )}
    </div>
  );
};

export default AdminHomeConfigPage;
