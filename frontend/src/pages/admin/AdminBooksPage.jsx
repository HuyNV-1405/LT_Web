import { useEffect, useState } from 'react';
import api from '../../services/api';

const EMPTY_FORM = {
  title: '',
  author: '',
  price: '',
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
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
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
      price: book.price,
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
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Quản lý Sách</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Tên sách"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          required
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          placeholder="Tác giả"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          required
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          required
          min={0}
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
          placeholder="Số lượng tồn kho"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="url"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="URL ảnh bìa (tùy chọn)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Mô tả nội dung sách"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 lg:col-span-3"
        />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {editingId ? 'Cập nhật sách' : 'Thêm sách mới'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Tên sách</th>
              <th className="px-4 py-3">Tác giả</th>
              <th className="px-4 py-3">Danh mục</th>
              <th className="px-4 py-3">Giá</th>
              <th className="px-4 py-3">Tồn kho</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {books.map((book) => (
              <tr key={book._id}>
                <td className="px-4 py-3 font-medium text-slate-800">{book.title}</td>
                <td className="px-4 py-3 text-slate-600">{book.author}</td>
                <td className="px-4 py-3 text-slate-600">{book.category?.name}</td>
                <td className="px-4 py-3 font-medium text-rose-600">
                  {book.price.toLocaleString('vi-VN')} đ
                </td>
                <td className="px-4 py-3">{book.stock}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleEdit(book)}
                    className="mr-3 text-indigo-600 hover:underline"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(book._id)}
                    className="text-rose-600 hover:underline"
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
