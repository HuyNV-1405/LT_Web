const Footer = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} BookStore - Cửa hàng sách trực tuyến (BTL Lập trình Web PTIT).</p>
        <p>React • Express • MongoDB</p>
      </div>
    </footer>
  );
};

export default Footer;
