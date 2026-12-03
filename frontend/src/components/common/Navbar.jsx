import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BookOpen, ShoppingCart, LogOut, Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { selectCartCount } from '../../store/cartSlice';

const Navbar = () => {
  const { user, logout } = useAuth();
  const cartCount = useSelector(selectCartCount);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-indigo-600">
          <BookOpen className="h-6 w-6" />
          <span>BookStore</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/" className="text-sm font-medium text-slate-700 hover:text-indigo-600">
            Trang chủ
          </Link>
          <Link to="/books" className="text-sm font-medium text-slate-700 hover:text-indigo-600">
            Tất cả sách
          </Link>
          {user && (
            <Link to="/my-orders" className="text-sm font-medium text-slate-700 hover:text-indigo-600">
              Đơn hàng của tôi
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <Shield className="h-4 w-4" />
              Quản trị
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            to="/cart"
            className="relative flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <ShoppingCart className="h-5 w-5" />
            <span>Giỏ hàng</span>
            {cartCount > 0 && (
              <span className="ml-1 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600">Xin chào, {user.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setMenuOpen(false)} className="py-1.5 text-sm font-medium">
              Trang chủ
            </Link>
            <Link to="/books" onClick={() => setMenuOpen(false)} className="py-1.5 text-sm font-medium">
              Tất cả sách
            </Link>
            <Link to="/cart" onClick={() => setMenuOpen(false)} className="py-1.5 text-sm font-medium">
              Giỏ hàng ({cartCount})
            </Link>
            {user && (
              <Link to="/my-orders" onClick={() => setMenuOpen(false)} className="py-1.5 text-sm font-medium">
                Đơn hàng của tôi
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="py-1.5 text-sm font-medium text-indigo-600">
                Trang Quản trị
              </Link>
            )}
            <div className="mt-2 border-t border-slate-100 pt-2">
              {user ? (
                <button onClick={handleLogout} className="text-sm font-medium text-red-600">
                  Đăng xuất ({user.name})
                </button>
              ) : (
                <div className="flex gap-3">
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-indigo-600">
                    Đăng nhập
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-slate-700">
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
