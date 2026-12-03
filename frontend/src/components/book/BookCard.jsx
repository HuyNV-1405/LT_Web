import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShoppingCart } from 'lucide-react';
import { addToCart } from '../../store/cartSlice';

const BookCard = ({ book }) => {
  const dispatch = useDispatch();

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/books/${book._id}`} className="aspect-[3/4] overflow-hidden bg-slate-100">
        <img
          src={book.image || 'https://placehold.co/300x420?text=Book+Cover'}
          alt={book.title}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-indigo-600">{book.category?.name || 'Chưa phân loại'}</p>
        <Link to={`/books/${book._id}`} className="mt-1 line-clamp-2 font-semibold text-slate-800 hover:text-indigo-600">
          {book.title}
        </Link>
        <p className="mt-0.5 text-xs text-slate-500">{book.author}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-bold text-rose-600">{book.price?.toLocaleString('vi-VN')} đ</span>
          <button
            disabled={book.stock <= 0}
            onClick={() => dispatch(addToCart({ book, quantity: 1 }))}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {book.stock > 0 ? 'Thêm' : 'Hết hàng'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
