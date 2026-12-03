import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-12 border-t-4 border-[#8f191a] bg-white text-sm text-[#444]">
      <div className="mx-auto grid max-w-[1260px] grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#8f191a] text-sm font-black text-[#facc15]">
              PB
            </span>
            <span className="text-base font-bold text-[#8f191a]">PTIT BOOKS</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Cửa hàng sách trực tuyến — Kiến tạo những ước mơ. Cam kết 100% sách bản quyền chính hãng,
            giao hàng toàn quốc.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-bold uppercase text-[#8f191a]">Hỗ trợ khách hàng</h4>
          <ul className="space-y-2 text-xs text-slate-600">
            <li><Link to="/books" className="hover:text-[#8f191a]">Tất cả sản phẩm</Link></li>
            <li><Link to="/cart" className="hover:text-[#8f191a]">Giỏ hàng của bạn</Link></li>
            <li><Link to="/my-orders" className="hover:text-[#8f191a]">Tra cứu đơn hàng</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-bold uppercase text-[#8f191a]">Chính sách</h4>
          <ul className="space-y-2 text-xs text-slate-600">
            <li>Cam kết 100% hàng chính hãng</li>
            <li>Miễn phí hoàn hàng trong 7 ngày</li>
            <li>Mở hộp kiểm tra trước khi nhận</li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-bold uppercase text-[#8f191a]">Liên hệ</h4>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-[#8f191a]" /> Kho Hà Nội - Việt Nam</li>
            <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-[#8f191a]" /> Hotline: 1900 1234</li>
            <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-[#8f191a]" /> support@ptitbooks.vn</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-[#f5f5f5] py-3 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PTIT Books — Bài tập lớn Lập trình Web PTIT.
      </div>
    </footer>
  );
};

export default Footer;
