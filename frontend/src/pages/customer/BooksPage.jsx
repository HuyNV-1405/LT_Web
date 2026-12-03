import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import BookCard from '../../components/book/BookCard';
import Pagination from '../../components/common/Pagination';

const BooksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data || [])).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/books', { params: { search, category, minPrice, maxPrice, sort, page, limit: 8 } })
      .then((res) => {
        setBooks(res.data.books || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, category, minPrice, maxPrice, sort, page]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Danh sách sách</h1>

      {/* Bộ lọc */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          value={search}
          onChange={(e) => updateFilter('search', e.target.value)}
          placeholder="Tìm theo tên sách, tác giả..."
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={minPrice}
          onChange={(e) => updateFilter('minPrice', e.target.value)}
          placeholder="Giá từ (đ)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => updateFilter('maxPrice', e.target.value)}
          placeholder="Giá đến (đ)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
        </select>
      </div>

      {/* Kết quả */}
      <div className="mt-6">
        {loading ? (
          <p className="text-slate-500">Đang tải...</p>
        ) : books.length === 0 ? (
          <p className="text-slate-500">Không tìm thấy cuốn sách nào phù hợp.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          const next = new URLSearchParams(searchParams);
          next.set('page', String(nextPage));
          setSearchParams(next);
        }}
      />
    </div>
  );
};

export default BooksPage;
