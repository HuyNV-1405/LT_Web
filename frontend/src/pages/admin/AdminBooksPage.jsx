import { useEffect, useState } from 'react';
import api from '../../services/api';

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

  const fetchData = async () => {
    const [booksRes, catRes] = await Promise.all([
      api.get('/books?limit=50'),
      api.get('/categories'),
    ]);
    setBooks(booksRes.data.books || []);
    setCategories(catRes.data || []);
  };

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
          placeholder="Giá bán (đ)"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <input
          type="number"
          min={0}
          value={form.originalPrice}
          onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
          placeholder="Giá bìa gốc (đ, tùy chọn)"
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
        <input
          type="url"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="URL ảnh bìa (tùy chọn)"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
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
            {books.map((book) => (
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
                  <p className="font-bold text-[#d70018]">{book.price.toLocaleString('vi-VN')}đ</p>
                  {book.originalPrice > book.price && (
                    <p className="text-xs text-slate-400 line-through">
                      {book.originalPrice.toLocaleString('vi-VN')}đ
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBooksPage;
