import { Link, NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, FolderTree, BookMarked, Package, Users, ArrowLeft, SlidersHorizontal } from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Thống kê', icon: LayoutDashboard, end: true },
  { to: '/admin/categories', label: 'Quản lý Danh mục', icon: FolderTree },
  { to: '/admin/books', label: 'Quản lý Sách', icon: BookMarked },
  { to: '/admin/orders', label: 'Quản lý Đơn hàng', icon: Package },
  { to: '/admin/users', label: 'Quản lý Người dùng', icon: Users },
  { to: '/admin/homepage', label: 'Giao diện Trang chủ', icon: SlidersHorizontal },
];

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f5f5] md:flex-row">
      <aside className="w-full border-b border-slate-200 bg-white md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center gap-2 bg-[#8f191a] px-5 py-4 text-white">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#facc15] text-sm font-black text-[#facc15]">
            PB
          </span>
          <span className="text-base font-bold tracking-wide">PTIT BOOKS ADMIN</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-[#8f191a] text-white' : 'text-[#333] hover:bg-red-50 hover:text-[#8f191a]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          <Link
            to="/"
            className="mt-auto flex shrink-0 items-center gap-2 rounded px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 md:mt-6"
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
