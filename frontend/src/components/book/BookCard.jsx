import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShoppingBag } from 'lucide-react';
import { addToCart } from '../../store/cartSlice';
import { triggerFlyToCart } from '../../utils/flyToCart';

const BookCard = ({ book }) => {
  const dispatch = useDispatch();

  const originalPrice =
    book.originalPrice && book.originalPrice > book.price ? book.originalPrice : 0;
  const discountPercent = originalPrice
    ? Math.round(((originalPrice - book.price) / originalPrice) * 100)
    : 0;
  const isOutOfStock = book.stock <= 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition hover:shadow-md">
      {/* Khu vực ảnh + badge Hết hàng + dải ribbon đỏ đô */}
      <Link to={`/books/${book._id}`} className="relative block aspect-square overflow-hidden bg-slate-50">
        <img
          src={book.image || 'https://placehold.co/320x320/f8fafc/8f191a?text=PTIT+Books'}
          alt={book.title}
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            isOutOfStock ? 'opacity-70' : ''
          }`}
        />

        {isOutOfStock && (
          <span className="absolute left-2 top-2 rounded bg-slate-700/90 px-2 py-0.5 text-[11px] font-medium text-white">
            Hết hàng
          </span>
        )}

        {/* Dải ribbon đỏ đô dưới ảnh giống AZ Vietnam */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-r from-[#5c0b0c] via-[#8f191a] to-[#5c0b0c] px-2 py-1 text-center text-[10px] font-bold uppercase tracking-wide text-white">
          MUA 199K NHẬN QUÀ NGAY
        </div>
      </Link>

      {/* Thông tin sản phẩm */}
      <div className="flex flex-1 flex-col p-3">
        <Link
          to={`/books/${book._id}`}
          className="line-clamp-2 min-h-[38px] text-[13px] font-medium leading-snug text-[#222] hover:text-[#8f191a]"
        >
          {book.title}
        </Link>
        <p className="mt-1 truncate text-[11px] text-slate-400">{book.author}</p>

        {/* Giá bán + Giá gốc + Badge giảm giá % */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div>
            <p className="text-[14px] font-bold text-[#d70018]">
              {book.price?.toLocaleString('vi-VN')}đ
            </p>
            {originalPrice > 0 ? (
              <p className="text-[11px] text-slate-400 line-through">
                {originalPrice.toLocaleString('vi-VN')}đ
              </p>
            ) : (
              <p className="h-[16px]" />
            )}
          </div>

          {discountPercent > 0 && (
            <span className="rounded bg-[#d70018] px-1.5 py-0.5 text-[11px] font-bold text-white">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Nút THÊM VÀO GIỎ giống hệt AZ Vietnam (icon tròn đỏ + chữ in hoa đậm) */}
        <button
          disabled={isOutOfStock}
          onClick={(e) => {
            triggerFlyToCart(e.currentTarget);
            dispatch(addToCart({ book, quantity: 1 }));
          }}
          className={`mt-3 flex w-full items-center gap-2 rounded-full py-1 pl-1 pr-3 text-left transition ${
            isOutOfStock
              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
              : 'hover:bg-red-50'
          }`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
              isOutOfStock ? 'bg-slate-200 text-slate-400' : 'bg-[#d70018] text-white'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
          </span>
          <span
            className={`text-[11px] font-bold uppercase tracking-wide ${
              isOutOfStock ? 'text-slate-400' : 'text-[#222]'
            }`}
          >
            {isOutOfStock ? 'HẾT HÀNG' : 'THÊM VÀO GIỎ'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default BookCard;
