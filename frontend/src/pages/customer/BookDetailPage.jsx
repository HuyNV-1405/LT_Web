import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ShieldCheck,
  Truck,
  PhoneCall,
  RefreshCw,
  PackageCheck,
  Copy,
  Check,
  Share2,
} from 'lucide-react';
import api from '../../services/api';
import { addToCart } from '../../store/cartSlice';
import { triggerFlyToCart } from '../../utils/flyToCart';

const BookDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addedMsg, setAddedMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/books/${id}`)
      .then((res) => setBook(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-md bg-white p-10 text-center text-sm text-slate-500">
        Đang tải thông tin sách...
      </div>
    );
  }
  if (!book) {
    return (
      <div className="rounded-md bg-white p-10 text-center text-sm text-rose-600">
        Không tìm thấy sách.
      </div>
    );
  }

  const originalPrice =
    book.originalPrice && book.originalPrice > book.price ? book.originalPrice : 0;
  const discountPercent = originalPrice
    ? Math.round(((originalPrice - book.price) / originalPrice) * 100)
    : 0;
  const isOutOfStock = book.stock <= 0;

  const handleAddToCart = (e) => {
    triggerFlyToCart(e?.currentTarget);
    dispatch(addToCart({ book, quantity }));
    setAddedMsg('Đã thêm sản phẩm vào giỏ hàng!');
    setTimeout(() => setAddedMsg(''), 2500);
  };

  const handleBuyNow = () => {
    dispatch(addToCart({ book, quantity }));
    navigate('/checkout');
  };

  const handleCopyVoucher = () => {
    navigator.clipboard?.writeText('FREESHIP15K');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb giống ảnh 6 */}
      <nav className="text-xs text-slate-500">
        <Link to="/" className="hover:text-[#8f191a]">
          Trang chủ
        </Link>
        <span className="mx-2">/</span>
        <Link to="/books" className="hover:text-[#8f191a]">
          DANH MỤC SẢN PHẨM
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#333]">{book.title}</span>
      </nav>

      {/* KHỐI CHI TIẾT 3 CỘT GIỐNG ẢNH 6 */}
      <div className="rounded-md border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Cột 1: Ảnh bìa + Badge -30% OFF + Chia sẻ */}
          <div className="lg:col-span-4">
            <div className="relative overflow-hidden rounded border border-slate-200 bg-slate-50">
              {discountPercent > 0 && (
                <div className="absolute left-3 top-3 z-10 flex h-11 w-11 flex-col items-center justify-center rounded bg-[#d70018] text-center text-[11px] font-bold leading-tight text-white shadow">
                  <span>-{discountPercent}%</span>
                  <span className="text-[9px] font-semibold">OFF</span>
                </div>
              )}
              <img
                src={book.image || 'https://placehold.co/420x420/f8fafc/8f191a?text=PTIT+Books'}
                alt={book.title}
                className="aspect-square w-full object-contain p-2"
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              <img
                src={book.image || 'https://placehold.co/80x80/f8fafc/8f191a?text=PB'}
                alt={book.title}
                className="h-14 w-14 rounded border-2 border-[#8f191a] object-cover"
              />
              <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
                <Share2 className="h-4 w-4" />
                <span>Chia sẻ sản phẩm</span>
              </div>
            </div>
          </div>

          {/* Cột 2: Thông tin giá, số lượng, nút Thêm vào giỏ / Mua ngay */}
          <div className="flex flex-col lg:col-span-5">
            <h1 className="text-xl font-bold leading-snug text-[#8f191a] sm:text-2xl">
              {book.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span>
                Mã sản phẩm:{' '}
                <strong className="text-[#8f191a]">{book._id.slice(-10).toUpperCase()}</strong>
              </span>
              <span>
                Tình trạng:{' '}
                <strong className={isOutOfStock ? 'text-slate-500' : 'text-[#8f191a]'}>
                  {isOutOfStock ? 'Hết hàng' : `Còn hàng (${book.stock} cuốn)`}
                </strong>
              </span>
            </div>

            {/* Hộp giá xám nhạt giống ảnh 6 */}
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded bg-[#fafafa] px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Giá:</span>
              <span className="text-2xl font-extrabold text-[#d70018]">
                {book.price?.toLocaleString('vi-VN')}đ
              </span>
              {originalPrice > 0 && (
                <span className="text-base text-slate-400 line-through">
                  {originalPrice.toLocaleString('vi-VN')}đ
                </span>
              )}
              {discountPercent > 0 && (
                <span className="rounded border border-[#d70018] bg-white px-2 py-0.5 text-xs font-bold text-[#d70018]">
                  -{discountPercent}%
                </span>
              )}
            </div>

            {/* Bộ chọn số lượng [- 1 +] */}
            <div className="mt-5 flex items-center gap-4">
              <span className="text-sm font-medium text-slate-700">Số lượng:</span>
              <div className="flex items-center overflow-hidden rounded border border-slate-300">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 bg-slate-50 text-base font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={book.stock || 1}
                  value={quantity}
                  disabled={isOutOfStock}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, book.stock)))
                  }
                  className="h-9 w-12 border-x border-slate-300 text-center text-sm font-semibold focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= book.stock}
                  onClick={() => setQuantity((q) => Math.min(book.stock, q + 1))}
                  className="h-9 w-9 bg-slate-50 text-base font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            {/* 2 nút hành động lớn: THÊM VÀO GIỎ & MUA NGAY giống ảnh 6 */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="rounded border border-[#8f191a] bg-white py-3 text-xs font-bold uppercase tracking-wider text-[#8f191a] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400"
              >
                THÊM VÀO GIỎ
              </button>
              <button
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="rounded bg-[#d70018] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#b50014] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                MUA NGAY
              </button>
            </div>

            {addedMsg && (
              <p className="mt-3 text-xs font-semibold text-emerald-600">{addedMsg}</p>
            )}

            {/* 5 Cam kết giống ảnh 7 */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 text-xs text-slate-700 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-slate-500" />
                Cam kết 100% chính hãng
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-slate-500" />
                Miễn phí giao hàng
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-500" />
                Hoàn tiền 100% nếu hàng giả
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-slate-500" />
                Mở hộp kiểm tra nhận hàng
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-slate-500" />
                Hỗ trợ 24/7
              </div>
            </div>
          </div>

          {/* Cột 3: Thẻ Voucher Miễn phí 15K vận chuyển giống ảnh 6 */}
          <div className="lg:col-span-3">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-rose-50 text-[#d70018]">
                  <Truck className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#222]">Miễn phí 15K vận chuyển</p>
                  <p className="mt-0.5 text-xs text-slate-500">Đơn hàng từ 200k</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                <div className="text-[11px] text-slate-500">
                  <p>MÃ:</p>
                  <p className="font-bold text-[#222]">FREESHIP15K</p>
                </div>
                <button
                  onClick={handleCopyVoucher}
                  className="flex items-center gap-1 rounded-full bg-[#8f191a] px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:bg-[#741314]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Đã chép
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Sao chép mã
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI MÔ TẢ SẢN PHẨM GIỐNG ẢNH 7 */}
      <div className="rounded-md border border-slate-200 bg-white p-5">
        <div className="border-b border-slate-200">
          <h2 className="inline-block border-b-2 border-[#8f191a] pb-2.5 text-sm font-bold uppercase text-[#8f191a]">
            MÔ TẢ SẢN PHẨM
          </h2>
        </div>

        <div className="mt-4 space-y-1.5 text-sm text-[#333]">
          <p>
            <span className="font-medium text-slate-500">Tác giả:</span> {book.author}
          </p>
          <p>
            <span className="font-medium text-slate-500">Nhà xuất bản:</span>{' '}
            {book.publisher || 'NXB Dân Trí'}
          </p>
          <p>
            <span className="font-medium text-slate-500">Danh mục:</span>{' '}
            {book.category?.name || 'Sách'}
          </p>
          <p>
            <span className="font-medium text-slate-500">Giá bìa:</span>{' '}
            {(originalPrice || book.price).toLocaleString('vi-VN')} VNĐ
          </p>
          <p>
            <span className="font-medium text-slate-500">Tồn kho hiện tại:</span> {book.stock} cuốn
          </p>

          <div className="pt-4">
            <p className="font-semibold text-[#222]">Giới thiệu sách:</p>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">
              {book.description || 'Nội dung giới thiệu sách đang được cập nhật.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetailPage;
