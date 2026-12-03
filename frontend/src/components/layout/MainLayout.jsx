import { Outlet } from 'react-router-dom';
import Navbar from '../common/Navbar';
import Footer from '../common/Footer';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f5f5]">
      <Navbar />
      <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-4">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
