import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ArrowUpDown, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import BookCard from '../../components/book/BookCard';
import Pagination from '../../components/common/Pagination';

const PRICE_RANGES = [
  { label: 'Dưới 100.000đ', min: '', max: '100000' },
  { label: '100.000đ - 200.000đ', min: '100000', max: '200000' },
  { label: '200.000đ - 300.000đ', min: '200000', max: '300000' },
  { label: 'Trên 300.000đ', min: '300000', max: '' },
];

const BooksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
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
      .get('/books', { params: { search, category, minPrice, maxPrice, sort, page, limit: 10 } })
      .then((res) => {
        setBooks(res.data.books || []);
        setPagination(res.data.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, category, minPrice, maxPrice, sort, page]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const activeCategoryName =
    categories.find((c) => c._id === category)?.name || 'DANH MỤC SẢN PHẨM';

  return (
    <div className="space-y-4">
      {/* Breadcrumb giống ảnh 5 */}
      <nav className="text-xs text-slate-500">
        <Link to="/" className="hover:text-[#8f191a]">
          Trang chủ
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-[#333]">{activeCategoryName}</span>
      </nav>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* SIDEBAR LỌC BÊN TRÁI GIỐNG ẢNH 5 */}
        <aside className="space-y-4 lg:col-span-3">
          {/* Hộp lọc Danh mục */}
          <div className="rounded-md border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm font-bold text-[#222]">Danh Mục Sản Phẩm</h3>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
            <ul className="divide-y divide-slate-50 p-2 text-[13px]">
              <li>
                <button
                  onClick={() => updateFilter({ category: '' })}
                  className={`w-full rounded px-2.5 py-2 text-left transition ${
                    !category
                      ? 'bg-red-50 font-semibold text-[#8f191a]'
                      : 'text-[#333] hover:bg-slate-50 hover:text-[#8f191a]'
                  }`}
                >
                  Tất cả sản phẩm
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat._id}>
                  <button
                    onClick={() => updateFilter({ category: cat._id })}
                    className={`w-full rounded px-2.5 py-2 text-left transition ${
                      category === cat._id
                        ? 'bg-red-50 font-semibold text-[#8f191a]'
                        : 'text-[#333] hover:bg-slate-50 hover:text-[#8f191a]'
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Hộp lọc Khoảng giá */}
          <div className="rounded-md border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm font-bold text-[#222]">Khoảng Giá</h3>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
            <div className="space-y-2 p-4 text-[13px]">
              {PRICE_RANGES.map((range) => {
                const isSelected = minPrice === range.min && maxPrice === range.max;
                return (
                  <label key={range.label} className="flex cursor-pointer items-center gap-2 text-[#333]">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        isSelected
                          ? updateFilter({ minPrice: '', maxPrice: '' })
                          : updateFilter({ minPrice: range.min, maxPrice: range.max })
                      }
                      className="h-4 w-4 rounded border-slate-300 accent-[#8f191a]"
                    />
                    <span>{range.label}</span>
                  </label>
                );
              })}

              <div className="mt-3 grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => updateFilter({ minPrice: e.target.value })}
                  placeholder="Từ (đ)"
                  className="rounded border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[#8f191a] focus:outline-none"
                />
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => updateFilter({ maxPrice: e.target.value })}
                  placeholder="Đến (đ)"
                  className="rounded border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[#8f191a] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Hộp tìm kiếm nhanh */}
          <div className="rounded-md border border-slate-200 bg-white p-4">
            <h3 className="mb-2 text-sm font-bold text-[#222]">Tìm theo tên / tác giả</h3>
            <input
              type="text"
              value={search}
              onChange={(e) => updateFilter({ search: e.target.value })}
              placeholder="Nhập tên sách, tác giả..."
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-[#8f191a] focus:outline-none"
            />
            {(search || category || minPrice || maxPrice) && (
              <button
                onClick={resetFilters}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded border border-[#8f191a] py-1.5 text-xs font-semibold text-[#8f191a] hover:bg-red-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Xóa bộ lọc
              </button>
            )}
          </div>
        </aside>

        {/* DANH SÁCH SẢN PHẨM BÊN PHẢI GIỐNG ẢNH 5 */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3">
            <div className="flex items-baseline gap-3">
              <h1 className="text-lg font-extrabold uppercase text-[#8f191a]">
                {activeCategoryName}
              </h1>
              <span className="text-xs text-slate-500">
                <strong className="text-[#222]">{pagination.total}</strong> sản phẩm
              </span>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-slate-500" />
              <select
                value={sort}
                onChange={(e) => updateFilter({ sort: e.target.value })}
                className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#333] focus:border-[#8f191a] focus:outline-none"
              >
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="price_asc">Giá: Tăng dần</option>
                <option value="price_desc">Giá: Giảm dần</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="rounded-md bg-white p-10 text-center text-sm text-slate-500">
              Đang tải danh sách sách...
            </div>
          ) : books.length === 0 ? (
            <div className="rounded-md border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Không tìm thấy cuốn sách nào phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}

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
      </div>
    </div>
  );
};

export default BooksPage;
