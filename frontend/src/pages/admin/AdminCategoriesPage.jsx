import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  const fetchCategories = () => {
    api.get('/categories').then((res) => setCategories(res.data || [])).catch(console.error);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name, description });
      } else {
        await api.post('/categories', { name, description });
      }
      setName('');
      setDescription('');
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác thất bại');
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa danh mục này?')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Xóa thất bại');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Quản lý Danh mục sách</h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-white p-4 sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên danh mục (VD: Sách Văn Học)"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả ngắn"
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
        />
        <div className="flex gap-2">
          <button className="flex-1 rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#741314]">
            {editingId ? 'Cập nhật' : 'Thêm danh mục'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
              }}
              className="rounded border border-slate-300 px-3 py-2 text-xs font-medium"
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
              <th className="px-4 py-3">Tên danh mục</th>
              <th className="px-4 py-3">Mô tả</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((cat) => (
              <tr key={cat._id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-semibold text-[#222]">{cat.name}</td>
                <td className="px-4 py-3 text-slate-600">{cat.description}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleEdit(cat)}
                    className="mr-3 text-xs font-semibold text-[#8f191a] hover:underline"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(cat._id)}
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

export default AdminCategoriesPage;
