import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import {
  clearCart,
  removeFromCart,
  selectCartItems,
  selectCartTotal,
  updateQuantity,
} from '../../store/cartSlice';

const CartPage = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-slate-800">Giỏ hàng của bạn đang trống</h1>
        <Link
          to="/books"
          className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">Giỏ hàng ({items.length} sản phẩm)</h1>
          <button
            onClick={() => dispatch(clearCart())}
            className="text-sm font-medium text-rose-600 hover:underline"
          >
            Xóa toàn bộ giỏ
          </button>
        </div>

        {items.map((item) => (
          <div
            key={item.book}
            className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <img
                src={item.image || 'https://placehold.co/80x110?text=Book'}
                alt={item.title}
                className="h-20 w-16 rounded object-cover"
              />
              <div>
                <Link to={`/books/${item.book}`} className="font-semibold text-slate-800 hover:text-indigo-600">
                  {item.title}
                </Link>
                <p className="text-sm font-medium text-rose-600">{item.price.toLocaleString('vi-VN')} đ</p>
                <p className="text-xs text-slate-500">Kho còn: {item.stock}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={item.stock}
                value={item.quantity}
                onChange={(e) =>
                  dispatch(updateQuantity({ bookId: item.book, quantity: Number(e.target.value) }))
                }
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-center text-sm"
              />
              <button
                onClick={() => dispatch(removeFromCart(item.book))}
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                title="Xóa sản phẩm"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-800">Tóm tắt đơn hàng</h2>
        <div className="mt-4 flex justify-between text-sm text-slate-600">
          <span>Tạm tính</span>
          <span className="font-semibold text-slate-900">{total.toLocaleString('vi-VN')} đ</span>
        </div>
        <Link
          to="/checkout"
          className="mt-6 block w-full rounded-lg bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Tiến hành đặt hàng
        </Link>
      </div>
    </div>
  );
};

export default CartPage;
