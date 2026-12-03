import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = () => {
    api.get('/users').then((res) => setUsers(res.data || [])).catch(console.error);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, role) => {
    try {
      await api.patch(`/users/${userId}/role`, { role });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Cập nhật quyền thất bại');
    }
  };

  const handleToggleLock = async (userId) => {
    try {
      await api.patch(`/users/${userId}/lock`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác thất bại');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold uppercase text-[#8f191a]">Quản lý Người dùng</h1>

      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phân quyền</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-semibold text-[#222]">{u.name}</td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs focus:border-[#8f191a] focus:outline-none"
                  >
                    <option value="user">Khách hàng (user)</option>
                    <option value="admin">Quản trị (admin)</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      u.isLocked ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {u.isLocked ? 'Đã khóa' : 'Hoạt động'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleToggleLock(u._id)}
                    className="text-xs font-semibold text-[#8f191a] hover:underline"
                  >
                    {u.isLocked ? 'Mở khóa' : 'Khóa tài khoản'}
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

export default AdminUsersPage;
