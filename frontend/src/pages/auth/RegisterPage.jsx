import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto my-8 max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-center text-xl font-bold uppercase text-[#8f191a]">Tạo tài khoản mới</h1>
      <p className="mt-1 text-center text-xs text-slate-500">
        Đăng ký để mua sách và theo dõi đơn hàng dễ dàng.
      </p>

      {error && <div className="mt-4 rounded bg-rose-50 p-3 text-xs text-rose-600">{error}</div>}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Họ và tên</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
            placeholder="Nguyễn Văn A"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
            placeholder="Email"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Mật khẩu</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none"
            placeholder="Tối thiểu 6 ký tự"
          />
        </div>
        <button
          disabled={submitting}
          className="w-full rounded bg-[#8f191a] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#741314] disabled:opacity-60"
        >
          {submitting ? 'Đang xử lý...' : 'Đăng ký'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-600">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-semibold text-[#8f191a] hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
