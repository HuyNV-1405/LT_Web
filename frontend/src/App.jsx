import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/AdminLayout';
import RouteBaoVe from './components/common/RouteBaoVe';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import HomePage from './pages/customer/HomePage';
import BooksPage from './pages/customer/BooksPage';
import BookDetailPage from './pages/customer/BookDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';

import DashboardPage from './pages/admin/DashboardPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminBooksPage from './pages/admin/AdminBooksPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminHomeConfigPage from './pages/admin/AdminHomeConfigPage';

function App() {
  return (
    <Routes>
      {/* Khu vực Khách hàng */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Yêu cầu đăng nhập */}
        <Route
          path="/checkout"
          element={
            <RouteBaoVe>
              <CheckoutPage />
            </RouteBaoVe>
          }
        />
        <Route
          path="/my-orders"
          element={
            <RouteBaoVe>
              <MyOrdersPage />
            </RouteBaoVe>
          }
        />
      </Route>

      {/* Khu vực Quản trị viên */}
      <Route
        path="/admin"
        element={
          <RouteBaoVe requireAdmin>
            <AdminLayout />
          </RouteBaoVe>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="books" element={<AdminBooksPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="homepage" element={<AdminHomeConfigPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
