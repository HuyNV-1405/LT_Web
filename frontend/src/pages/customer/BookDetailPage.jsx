import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShoppingCart } from 'lucide-react';
import api from '../../services/api';
import { addToCart } from '../../store/cartSlice';

const BookDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addedMsg, setAddedMsg] = useState('');

  useEffect(() => {
    api
      .get(`/books/${id}`)
      .then((res) => setBook(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-slate-500">Đang tải thông tin sách...</p>;
  if (!book) return <p className="text-rose-600">Không tìm thấy sách.</p>;

  const handleAddToCart = () => {
    dispatch(addToCart({ book, quantity }));
    setAddedMsg('Đã thêm vào giỏ hàng!');
    setTimeout(() => setAddedMsg(''), 2000);
  };

  return (
    <div>
      <Link to="/books" className="text-sm text-indigo-600 hover:underline">
        ← Quay lại danh sách sách
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-slate-100">
          <img
            src={book.image || 'https://placehold.co/400x560?text=Book+Cover'}
            alt={book.title}
            className="mx-auto max-h-[460px] w-full object-contain"
          />
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-medium text-indigo-600">{book.category?.name}</span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{book.title}</h1>
          <p className="mt-1 text-sm text-slate-500">Tác giả: {book.author}</p>

          <p className="mt-4 text-2xl font-bold text-rose-600">
            {book.price?.toLocaleString('vi-VN')} đ
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Tình trạng:{' '}
            <span className={book.stock > 0 ? 'font-medium text-emerald-600' : 'font-medium text-rose-600'}>
              {book.stock > 0 ? `Còn ${book.stock} cuốn` : 'Hết hàng'}
            </span>
          </p>

          <p className="mt-4 leading-relaxed text-slate-700">{book.description || 'Chưa có mô tả cho cuốn sách này.'}</p>

          <div className="mt-6 flex items-center gap-4">
            <input
              type="number"
              min={1}
              max={book.stock || 1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value), book.stock)))}
              disabled={book.stock <= 0}
              className="w-20 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm"
            />
            <button
              disabled={book.stock <= 0}
              onClick={handleAddToCart}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
            >
              <ShoppingCart className="h-4 w-4" />
              Thêm vào giỏ hàng
            </button>
          </div>

          {addedMsg && <p className="mt-3 text-sm font-medium text-emerald-600">{addedMsg}</p>}
        </div>
      </div>
    </div>
  );
};

export default BookDetailPage;
