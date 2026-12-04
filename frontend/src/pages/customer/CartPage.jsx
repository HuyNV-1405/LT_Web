import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Trash2 } from 'lucide-react';
import {
  clearCart,
  removeFromCart,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
  updateQuantity,
} from '../../store/cartSlice';

const FALLBACK_IMAGE = 'https://placehold.co/160x200/f8fafc/8f191a?text=PTIT+Books';

const CartItemRow = ({ item, onUpdateQuantity, onRemove }) => {
  const [qtyInput, setQtyInput] = useState(String(item.quantity));

  useEffect(() => {
    setQtyInput(String(item.quantity));
  }, [item.quantity]);

  const handleInputChange = (e) => {
    const raw = e.target.value;
    setQtyInput(raw);
    if (raw === '') return;

    const parsed = Math.floor(Number(raw));
    if (Number.isFinite(parsed) && parsed >= 1) {
      onUpdateQuantity(item.book, parsed);
    }
  };

  const handleInputBlur = () => {
    const parsed = Math.floor(Number(qtyInput));
    if (!Number.isFinite(parsed) || parsed < 1) {
      onUpdateQuantity(item.book, 1);
      setQtyInput('1');
      return;
    }
    const clamped = Math.min(parsed, item.stock);
    onUpdateQuantity(item.book, clamped);
    setQtyInput(String(clamped));
  };

  const lineTotal = item.price * item.quantity;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-md border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <Link
          to={`/books/${item.book}`}
          className="shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-50"
        >
          <img
            src={item.image || FALLBACK_IMAGE}
            alt={item.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-24 w-20 object-cover"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={`/books/${item.book}`}
            className="line-clamp-2 text-sm font-bold text-[#222] transition hover:text-[#8f191a] sm:text-base"
          >
            {item.title}
          </Link>
          <p className="mt-1 text-sm font-bold text-[#d70018]">
            {item.price.toLocaleString('vi-VN')}đ
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Kho còn: <span className="font-medium text-slate-700">{item.stock} cuốn</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center overflow-hidden rounded border border-slate-300">
          <button
            type="button"
            disabled={item.quantity <= 1}
            onClick={() => onUpdateQuantity(item.book, item.quantity - 1)}
            className="h-9 w-9 bg-slate-50 text-base font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Giảm số lượng"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={item.stock}
            value={qtyInput}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            aria-label={`Số lượng ${item.title}`}
            className="h-9 w-12 border-x border-slate-300 text-center text-sm font-semibold text-[#222] focus:outline-none"
          />
          <button
            type="button"
            disabled={item.quantity >= item.stock}
            onClick={() => onUpdateQuantity(item.book, item.quantity + 1)}
            className="h-9 w-9 bg-slate-50 text-base font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Tăng số lượng"
          >
            +
          </button>
        </div>

        <div className="min-w-[110px] text-left sm:text-right">
          <p className="text-[11px] text-slate-500">Thành tiền</p>
          <p className="text-base font-extrabold text-[#d70018]">
            {lineTotal.toLocaleString('vi-VN')}đ
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.book)}
          className="rounded p-2 text-slate-400 transition hover:bg-rose-50 hover:text-[#d70018]"
          title="Xóa sản phẩm"
          aria-label={`Xóa ${item.title} khỏi giỏ hàng`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

const CartPage = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const totalCount = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  const handleUpdateQuantity = (bookId, quantity) => {
    dispatch(updateQuantity({ bookId, quantity }));
  };

  const handleRemoveItem = (bookId) => {
    dispatch(removeFromCart(bookId));
  };

  const handleClearCart = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ sản phẩm khỏi giỏ hàng?')) {
      dispatch(clearCart());
    }
  };

  return (
    <div className="space-y-4">
      <nav className="text-xs text-slate-500">
        <Link to="/" className="hover:text-[#8f191a]">
          Trang chủ
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-[#333]">Giỏ hàng</span>
      </nav>

      {items.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#8f191a]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold uppercase text-[#8f191a] sm:text-xl">
            Giỏ hàng của bạn đang trống
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Hãy khám phá danh mục sách PTIT Books để chọn cho mình những đầu sách phù hợp.
          </p>
          <Link
            to="/books"
            className="mt-6 inline-flex items-center gap-2 rounded bg-[#8f191a] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#741314]"
          >
            <ArrowLeft className="h-4 w-4" />
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-5 py-4">
              <div>
                <h1 className="text-lg font-extrabold uppercase text-[#8f191a] sm:text-xl">
                  Giỏ hàng ({items.length} đầu sách)
                </h1>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tổng số lượng: {totalCount} sản phẩm
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearCart}
                className="inline-flex items-center gap-1.5 rounded border border-rose-200 px-3 py-1.5 text-xs font-semibold text-[#d70018] transition hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa toàn bộ giỏ
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item) => (
                <CartItemRow
                  key={item.book}
                  item={item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemoveItem}
                />
              ))}
            </div>
          </div>

          <aside className="h-fit rounded-md border border-slate-200 bg-white p-5 lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="border-b border-slate-100 pb-3 text-base font-extrabold uppercase text-[#8f191a]">
              Tóm tắt đơn hàng
            </h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Tổng số lượng</span>
                <span className="font-semibold text-[#222]">{totalCount} sản phẩm</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-bold text-[#222]">Tổng tiền</span>
                <span className="text-xl font-extrabold text-[#d70018]">
                  {total.toLocaleString('vi-VN')}đ
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <Link
                to="/checkout"
                className="block w-full rounded bg-[#d70018] px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#b50014]"
              >
                Tiến hành đặt hàng
              </Link>
              <Link
                to="/books"
                className="flex w-full items-center justify-center gap-1.5 rounded border border-[#8f191a] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#8f191a] transition hover:bg-red-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Tiếp tục mua sắm
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CartPage;
