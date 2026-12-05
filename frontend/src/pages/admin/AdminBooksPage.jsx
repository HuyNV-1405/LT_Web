import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Upload, X } from 'lucide-react';
import api from '../../services/api';

const readBookCoverFile = (file) =>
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
        const maxSide = 720;
        const scale = Math.max(img.width, img.height) > maxSide ? maxSide / Math.max(img.width, img.height) : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const EMPTY_FORM = {
  title: '',
  author: '',
  publisher: 'NXB Dân Trí',
  price: '',
  originalPrice: '',
  stock: '',
  category: '',
  image: '',
  description: '',
};

const AdminBooksPage = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const fileInputRef = useRef(null);

  const handleSelectImageFile = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await readBookCoverFile(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      alert(err.message || 'Tải ảnh thất bại');
    }
  };

  const fetchData = async () => {
    const [booksRes, catRes] = await Promise.all([
      api.get('/books?limit=100'),
      api.get('/categories'),
    ]);
    setBooks(booksRes.data.books || []);
    setCategories(catRes.data || []);
  };

  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return books.filter((book) => {
      const matchCategory = !filterCategory || book.category?._id === filterCategory;
      const matchSearch =
        !q ||
        book.title?.toLowerCase().includes(q) ||
        book.author?.toLowerCase().includes(q) ||
        book.publisher?.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [books, searchTerm, filterCategory]);

  useEffect(() => {
    fetchData().catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : 0,
      stock: Number(form.stock),
    };
    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, payload);
      } else {
        await api.post('/books', payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lưu sách thất bại');
    }
  };

  const handleEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title,
      author: book.author,
      publisher: book.publisher || 'NXB Dân Trí',
      price: book.price,
      originalPrice: book.originalPrice || '',
      stock: book.stock,
      category: book.category?._id || '',
      image: book.image || '',
      description: book.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa sách này?')) return;
    try {
      await api.delete(`/books/${id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Xóa sách thất bại');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Quản lý Sách</h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Tên sách"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <input
          type="text"
          required
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          placeholder="Tác giả"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <input
          type="text"
          value={form.publisher}
          onChange={(e) => setForm({ ...form, publisher: e.target.value })}
          placeholder="Nhà xuất bản"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <select
          required
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        >
          <option value="">-- Chọn danh mục --</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          required
          min={0}
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          placeholder="Giá bán (VNĐ)"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <input
          type="number"
          min={0}
          value={form.originalPrice}
          onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
          placeholder="Giá bìa gốc (VNĐ, tùy chọn)"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <input
          type="number"
          required
          min={0}
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
          placeholder="Số lượng tồn kho"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleSelectImageFile(e.dataTransfer?.files?.[0]);
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleSelectImageFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {form.image && (
            <div className="relative shrink-0">
              <img
                src={form.image}
                alt="Preview"
                className="h-9 w-9 rounded border border-slate-200 object-cover"
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, image: '' })}
                className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#d70018] text-white"
                title="Xóa ảnh"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          )}
          <input
            type="text"
            value={form.image.startsWith('data:image/') ? '' : form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder={
              form.image.startsWith('data:image/')
                ? 'Đã chọn ảnh từ máy tính'
                : 'Link ảnh hoặc chọn từ máy...'
            }
            className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-[#8f191a] bg-red-50/60 px-2.5 py-2 text-xs font-bold text-[#8f191a] transition hover:bg-red-100"
            title="Chọn ảnh từ máy tính"
          >
            <Upload className="h-3.5 w-3.5" />
            Chọn ảnh
          </button>
        </div>
        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Mô tả nội dung sách"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none sm:col-span-2 lg:col-span-4"
        />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button className="rounded bg-[#8f191a] px-5 py-2 text-xs font-bold uppercase text-white hover:bg-[#741314]">
            {editingId ? 'Cập nhật sách' : 'Thêm sách mới'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="rounded border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      {/* Thanh tìm kiếm & lọc danh sách sách */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm nhanh theo tên sách, tác giả, NXB..."
              className="w-full rounded border border-slate-300 py-2 pl-9 pr-8 text-sm focus:border-[#8f191a] focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Xóa từ khóa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-medium text-slate-500">
          Hiển thị <strong className="text-[#222]">{filteredBooks.length}</strong> / {books.length}{' '}
          cuốn sách
        </span>
      </div>

      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Sách</th>
              <th className="px-4 py-3">Danh mục</th>
              <th className="px-4 py-3">Giá bán / Bìa</th>
              <th className="px-4 py-3">Tồn kho</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBooks.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  Không tìm thấy cuốn sách nào phù hợp.
                </td>
              </tr>
            ) : (
              filteredBooks.map((book) => (
              <tr key={book._id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={book.image || 'https://placehold.co/48x48/f8fafc/8f191a?text=PB'}
                      alt={book.title}
                      className="h-12 w-10 rounded border border-slate-200 object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#222]">{book.title}</p>
                      <p className="text-xs text-slate-500">{book.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{book.category?.name}</td>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#d70018]">{book.price.toLocaleString('vi-VN')} VNĐ</p>
                  {book.originalPrice > book.price && (
                    <p className="text-xs text-slate-400 line-through">
                      {book.originalPrice.toLocaleString('vi-VN')} VNĐ
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                      book.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {book.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleEdit(book)}
                    className="mr-3 text-xs font-semibold text-[#8f191a] hover:underline"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(book._id)}
                    className="text-xs font-semibold text-[#d70018] hover:underline"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBooksPage;
