import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import BookCard from '../../components/book/BookCard';

const HomePage = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [booksRes, catRes] = await Promise.all([
          api.get('/books?limit=8&sort=newest'),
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

  return (
    <div className="space-y-10">
      {/* Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-12 text-white sm:px-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Khám phá kho tàng tri thức mỗi ngày</h1>
        <p className="mt-3 max-w-xl text-indigo-100">
          Tìm kiếm hàng trăm đầu sách chọn lọc từ Văn học, Kinh tế, Kỹ năng sống đến Công nghệ thông tin.
        </p>
        <Link
          to="/books"
          className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
        >
          Xem tất cả sách
        </Link>
      </section>

      {/* Danh mục */}
      {categories.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-800">Danh mục nổi bật</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/books?category=${cat._id}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-indigo-500 hover:text-indigo-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sách mới nhất */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Sách mới nhất</h2>
          <Link to="/books" className="text-sm font-medium text-indigo-600 hover:underline">
            Xem tất cả →
          </Link>
        </div>
        {loading ? (
          <p className="text-slate-500">Đang tải sách...</p>
        ) : books.length === 0 ? (
          <p className="text-slate-500">Chưa có sách nào trong hệ thống. Hãy chạy seed hoặc thêm từ trang Admin.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
