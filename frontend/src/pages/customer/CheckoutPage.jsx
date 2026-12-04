import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CreditCard,
  Landmark,
  MapPin,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  clearCart,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
} from '../../store/cartSlice';

const FALLBACK_IMAGE = 'https://placehold.co/120x150/f8fafc/8f191a?text=PTIT+Books';
const PHONE_REGEX = /^(0\d{9,10}|\+84\d{9,10})$/;

const PAYMENT_OPTIONS = [
  {
    value: 'COD',
    label: 'Thanh toán khi nhận hàng (COD)',
    description: 'Thanh toán tiền mặt trực tiếp cho nhân viên giao hàng khi nhận sách.',
    icon: Banknote,
  },
  {
    value: 'BANK_TRANSFER',
    label: 'Chuyển khoản ngân hàng',
    description: 'Chuyển khoản theo hướng dẫn mã đơn hàng sau khi xác nhận.',
    icon: Landmark,
  },
];

const CheckoutPage = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totalCount = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const editedRef = useRef({
    fullName: false,
    phone: false,
    address: false,
  });

  useEffect(() => {
    if (!user) return;
    if (!editedRef.current.fullName && user.name) {
      setFullName((prev) => prev || user.name);
    }
    if (!editedRef.current.phone && user.phone) {
      setPhone((prev) => prev || user.phone);
    }
    if (!editedRef.current.address && user.address) {
      setAddress((prev) => prev || user.address);
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const normalizedPhone = trimmedPhone.replace(/[\s.-]/g, '');
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      setError('Vui lòng nhập họ tên người nhận.');
      return;
    }
    if (!trimmedPhone) {
      setError('Vui lòng nhập số điện thoại.');
      return;
    }
    if (!PHONE_REGEX.test(normalizedPhone)) {
      setError('Số điện thoại không hợp lệ (gồm 10–11 chữ số, bắt đầu bằng 0 hoặc +84).');
      return;
    }
    if (!trimmedAddress) {
      setError('Vui lòng nhập địa chỉ giao hàng.');
      return;
    }
    if (paymentMethod !== 'COD' && paymentMethod !== 'BANK_TRANSFER') {
      setError('Phương thức thanh toán không hợp lệ.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await api.post('/orders', {
        items: items.map((item) => ({ book: item.book, quantity: item.quantity })),
        shippingAddress: {
          fullName: trimmedName,
          phone: normalizedPhone,
          address: trimmedAddress,
        },
        paymentMethod,
      });
      dispatch(clearCart());
      navigate('/my-orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Đặt hàng thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <nav className="text-xs text-slate-500">
        <Link to="/" className="hover:text-[#8f191a]">
          Trang chủ
        </Link>
        <span className="mx-2">/</span>
        <Link to="/cart" className="hover:text-[#8f191a]">
          Giỏ hàng
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-[#333]">Đặt hàng</span>
      </nav>

      {items.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#8f191a]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold uppercase text-[#8f191a] sm:text-xl">
            Giỏ hàng của bạn đang trống
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Bạn chưa có sản phẩm nào để thanh toán. Vui lòng thêm sách vào giỏ hàng trước khi đặt hàng.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/books"
              className="rounded bg-[#8f191a] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#741314]"
            >
              Khám phá sách ngay
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 rounded border border-[#8f191a] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#8f191a] transition hover:bg-red-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Quay lại giỏ hàng
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MapPin className="h-5 w-5 text-[#8f191a]" />
                <h1 className="text-lg font-extrabold uppercase text-[#8f191a] sm:text-xl">
                  Thông tin giao hàng
                </h1>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="checkout-fullName"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Họ tên người nhận <span className="text-[#d70018]">*</span>
                  </label>
                  <input
                    id="checkout-fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      editedRef.current.fullName = true;
                      setFullName(e.target.value);
                    }}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-[#222] focus:border-[#8f191a] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Số điện thoại <span className="text-[#d70018]">*</span>
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      editedRef.current.phone = true;
                      setPhone(e.target.value);
                    }}
                    placeholder="0912345678"
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-[#222] focus:border-[#8f191a] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Địa chỉ giao hàng <span className="text-[#d70018]">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    value={address}
                    onChange={(e) => {
                      editedRef.current.address = true;
                      setAddress(e.target.value);
                    }}
                    placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-[#222] focus:border-[#8f191a] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <CreditCard className="h-5 w-5 text-[#8f191a]" />
                <h2 className="text-base font-extrabold uppercase text-[#8f191a]">
                  Phương thức thanh toán
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {PAYMENT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isSelected = paymentMethod === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition ${
                        isSelected
                          ? 'border-[#8f191a] bg-red-50/40'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={isSelected}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="mt-1 h-4 w-4 accent-[#8f191a]"
                      />
                      <Icon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          isSelected ? 'text-[#8f191a]' : 'text-slate-400'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-bold text-[#222]">{option.label}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{option.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-md border border-slate-200 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-extrabold uppercase text-[#8f191a]">
                  Đơn hàng của bạn
                </h2>
                <Link to="/cart" className="text-xs font-semibold text-[#8f191a] hover:underline">
                  Chỉnh sửa
                </Link>
              </div>

              <ul className="mt-4 max-h-[340px] divide-y divide-slate-100 overflow-y-auto pr-1">
                {items.map((item) => {
                  const lineTotal = item.price * item.quantity;
                  return (
                    <li key={item.book} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <img
                        src={item.image || FALLBACK_IMAGE}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-14 w-11 shrink-0 rounded border border-slate-200 bg-slate-50 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-semibold text-[#222]">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.price.toLocaleString('vi-VN')}đ × {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-[#d70018]">
                        {lineTotal.toLocaleString('vi-VN')}đ
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Tổng số lượng</span>
                  <span className="font-semibold text-[#222]">{totalCount} sản phẩm</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-base font-bold text-[#222]">Tổng thanh toán</span>
                  <span className="text-xl font-extrabold text-[#d70018]">
                    {total.toLocaleString('vi-VN')}đ
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full rounded bg-[#d70018] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#b50014] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Đang tạo đơn hàng...' : 'Xác nhận đặt hàng'}
              </button>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-[#8f191a]" />
                <span>Cam kết sách chính hãng tại PTIT Books</span>
              </div>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
};

export default CheckoutPage;
