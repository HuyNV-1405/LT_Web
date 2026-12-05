import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Search,
  MapPin,
  User,
  ShoppingBag,
  ChevronDown,
  Menu,
  Award,
  RotateCcw,
  Truck,
  Shield,
  LogOut,
  Package,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { selectCartCount } from '../../store/cartSlice';
import api from '../../services/api';

const Navbar = () => {
  const { user, login, logout } = useAuth();
  const cartCount = useSelector(selectCartCount);
  const navigate = useNavigate();
  const location = useLocation();

  const [keyword, setKeyword] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  // Quick login form state trong dropdown giống ảnh AZ Vietnam
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const authRef = useRef(null);
  const catRef = useRef(null);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (authRef.current && !authRef.current.contains(e.target)) setAuthOpen(false);
      if (catRef.current && !catRef.current.contains(e.target)) setCatMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = keyword.trim();
    navigate(q ? `/books?search=${encodeURIComponent(q)}` : '/books');
  };

  const handleQuickLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      setAuthOpen(false);
      setEmail('');
      setPassword('');
      if (loggedUser.role === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Email hoặc mật khẩu không đúng');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    setAuthOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Tầng 1: Thanh đỏ đô #8f191a */}
      <div className="bg-[#8f191a] text-white">
        <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-3 px-4 py-3">
          {/* Nút menu mobile */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded p-1.5 text-white hover:bg-white/10 lg:hidden"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {/* Logo PTIT Books */}
          <Link to="/" className="flex shrink-0 flex-col items-center leading-none">
            <div className="flex items-center gap-1">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-sm border-2 border-[#facc15] bg-[#8f191a] text-lg font-black tracking-tighter text-[#facc15]">
                PB
              </span>
            </div>
            <span className="mt-1 text-[11px] font-bold tracking-widest text-white">PTIT BOOKS</span>
            <span className="hidden text-[9px] text-white/80 sm:block">Kiến tạo những ước mơ</span>
          </Link>

          {/* Ô tìm kiếm */}
          <form onSubmit={handleSearch} className="hidden flex-1 max-w-[540px] md:flex">
            <div className="flex w-full items-center overflow-hidden rounded bg-white p-1 shadow-inner">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm kiếm sản phẩm..."
                className="w-full px-3 py-1.5 text-sm text-[#222] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-8 w-12 shrink-0 items-center justify-center rounded bg-[#8f191a] text-white transition hover:bg-[#741314]"
                aria-label="Tìm kiếm"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Cụm phải: Kho giao hàng | Tài khoản (Dropdown Login) | Giỏ hàng */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Kho giao hàng */}
            <div className="hidden items-center gap-2 rounded-md bg-[#263238] px-3 py-1.5 text-xs xl:flex">
              <MapPin className="h-4 w-4 text-white/90" />
              <div className="leading-tight">
                <p className="text-[11px] text-white/80">Giao hàng</p>
                <p className="font-semibold text-white">Kho Hà Nội</p>
              </div>
            </div>

            {/* Tài khoản + Dropdown đăng nhập giống hệt ảnh 4 */}
            <div className="relative" ref={authRef}>
              <button
                onClick={() => setAuthOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded px-2 py-1 text-left transition hover:bg-white/10"
              >
                <User className="h-5 w-5 shrink-0" />
                <div className="hidden leading-tight sm:block">
                  {user ? (
                    <>
                      <p className="text-[11px] text-white/80">Xin chào,</p>
                      <p className="flex items-center gap-1 text-xs font-semibold">
                        <span className="max-w-[110px] truncate">{user.name}</span>
                        <ChevronDown className="h-3.5 w-3.5" />
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-[11px] text-white/90">Đăng nhập / Đăng ký</p>
                      <p className="flex items-center gap-1 text-xs font-semibold">
                        Tài khoản của tôi <ChevronDown className="h-3.5 w-3.5" />
                      </p>
                    </>
                  )}
                </div>
              </button>

              {authOpen && (
                <div className="absolute right-0 mt-3 w-[320px] rounded border border-slate-200 bg-white p-5 text-[#222] shadow-xl">
                  {/* Mũi tên tam giác phía trên */}
                  <div className="absolute -top-2 right-8 h-4 w-4 rotate-45 border-l border-t border-slate-200 bg-white" />

                  {user ? (
                    <div className="space-y-2">
                      <div className="border-b border-slate-100 pb-3">
                        <p className="font-bold text-[#8f191a]">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                      <Link
                        to="/my-orders"
                        onClick={() => setAuthOpen(false)}
                        className="flex items-center gap-2 rounded px-2 py-2 text-sm hover:bg-slate-100"
                      >
                        <Package className="h-4 w-4 text-[#8f191a]" />
                        Đơn hàng của tôi
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setAuthOpen(false)}
                          className="flex items-center gap-2 rounded bg-red-50 px-2 py-2 text-sm font-medium text-[#8f191a] hover:bg-red-100"
                        >
                          <Shield className="h-4 w-4" />
                          Trang Quản trị (Admin)
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Đăng xuất
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-center text-base font-semibold tracking-wide text-[#8f191a]">
                        ĐĂNG NHẬP TÀI KHOẢN
                      </h3>
                      <p className="mt-1 text-center text-xs text-slate-500">
                        Nhập email và mật khẩu của bạn:
                      </p>

                      {loginError && (
                        <div className="mt-3 rounded bg-rose-50 px-3 py-2 text-xs text-rose-600">
                          {loginError}
                        </div>
                      )}

                      <form onSubmit={handleQuickLogin} className="mt-4 space-y-3">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email"
                          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
                        />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mật khẩu"
                          className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
                        />
                        <button
                          disabled={submitting}
                          className="w-full rounded bg-[#8f191a] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#741314] disabled:opacity-60"
                        >
                          {submitting ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
                        </button>
                      </form>

                      <div className="mt-4 space-y-1 text-xs text-slate-600">
                        <p>
                          Khách hàng mới?{' '}
                          <Link
                            to="/register"
                            onClick={() => setAuthOpen(false)}
                            className="font-medium text-[#8f191a] hover:underline"
                          >
                            Tạo tài khoản
                          </Link>
                        </p>
                        <p>
                          Hoặc mở trang đầy đủ:{' '}
                          <Link
                            to="/login"
                            onClick={() => setAuthOpen(false)}
                            className="font-medium text-[#8f191a] hover:underline"
                          >
                            Đăng nhập
                          </Link>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Giỏ hàng */}
            <Link
              id="navbar-cart-target"
              to="/cart"
              className="relative flex items-center gap-2 rounded px-2 py-1.5 transition hover:bg-white/10"
            >
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e11d1d] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              </div>
              <span className="hidden text-xs font-medium sm:inline">Giỏ hàng</span>
            </Link>
          </div>
        </div>

        {/* Thanh tìm kiếm mobile */}
        <form onSubmit={handleSearch} className="px-4 pb-3 md:hidden">
          <div className="flex w-full items-center overflow-hidden rounded bg-white p-1">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm kiếm sản phẩm..."
              className="w-full px-3 py-1 text-sm text-[#222] focus:outline-none"
            />
            <button type="submit" className="rounded bg-[#8f191a] px-3 py-1.5 text-white">
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Tầng 2: Sub-header nền trắng giống ảnh 1, 5, 6 */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1260px] items-center px-4">
          {/* Nút DANH MỤC SẢN PHẨM */}
          <div className="relative w-[240px] shrink-0 border-r border-slate-100 py-2.5 pr-4" ref={catRef}>
            <button
              onClick={() => !isHome && setCatMenuOpen((prev) => !prev)}
              className="flex w-full items-center gap-2 text-sm font-bold uppercase text-[#8f191a]"
            >
              <Menu className="h-4 w-4" />
              <span>DANH MỤC SẢN PHẨM</span>
            </button>

            {/* Dropdown danh mục khi ở trang con */}
            {!isHome && catMenuOpen && (
              <div className="absolute left-0 top-full z-30 w-[240px] border border-slate-200 bg-white py-2 shadow-lg">
                <Link
                  to="/books"
                  onClick={() => setCatMenuOpen(false)}
                  className="block px-4 py-2 text-sm font-medium text-[#222] hover:bg-red-50 hover:text-[#8f191a]"
                >
                  Tất cả sản phẩm
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/books?category=${cat._id}`}
                    onClick={() => setCatMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-[#333] hover:bg-red-50 hover:text-[#8f191a]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3 cam kết giống ảnh AZ Vietnam */}
          <div className="hidden flex-1 items-center gap-8 pl-6 text-xs font-medium text-[#333] md:flex">
            <span className="flex items-center gap-2">
              <Award className="h-4 w-4 text-slate-600" />
              Hàng chính hãng
            </span>
            <span className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-slate-600" />
              Miễn phí hoàn hàng
            </span>
            <span className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-slate-600" />
              Hỗ trợ vận chuyển
            </span>
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#8f191a]">
              Trang chủ
            </Link>
            <Link to="/books" onClick={() => setMobileOpen(false)} className="py-1 font-medium">
              Tất cả sách
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/books?category=${cat._id}`}
                onClick={() => setMobileOpen(false)}
                className="py-1 pl-3 text-slate-600"
              >
                {cat.name}
              </Link>
            ))}
            {user && (
              <Link to="/my-orders" onClick={() => setMobileOpen(false)} className="py-1 font-medium">
                Đơn hàng của tôi
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-1 font-semibold text-[#8f191a]">
                Trang Quản trị
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
