import { Link, NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, FolderTree, BookMarked, Package, Users, ArrowLeft } from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Thống kê', icon: LayoutDashboard, end: true },
  { to: '/admin/categories', label: 'Danh mục', icon: FolderTree },
  { to: '/admin/books', label: 'Quản lý Sách', icon: BookMarked },
  { to: '/admin/orders', label: 'Đơn hàng', icon: Package },
  { to: '/admin/users', label: 'Người dùng', icon: Users },
];

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 md:flex-row">
      <aside className="w-full border-b border-slate-200 bg-white md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <span className="text-lg font-bold text-indigo-600">BookStore Admin</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          <Link
            to="/"
            className="mt-auto flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 md:mt-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Về cửa hàng
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
