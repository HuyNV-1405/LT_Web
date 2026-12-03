# Cửa Hàng Sách Trực Tuyến (BookStore)

Bài tập lớn cuối kỳ môn Lập trình Web — Ứng dụng web fullstack xây dựng với **React (Vite)**, **Express**, **MongoDB (Mongoose)**.

## 1. Công nghệ sử dụng
- **Frontend (`frontend/`):** React, Vite, React Router, Tailwind CSS, Context API (`AuthContext`), Redux Toolkit (Giỏ hàng + `localStorage`), Axios.
- **Backend (`backend/`):** Node.js, Express, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, CORS, Error Middleware.
- **Database:** MongoDB (4 collections có quan hệ: `Users`, `Categories`, `Books`, `Orders`).

## 2. Chức năng chính
- **Chung & Xác thực:** Đăng ký, đăng nhập (`bcrypt` + `JWT`), `AuthContext`, `RouteBaoVe`, phân quyền `user` / `admin`.
- **Khách hàng:** Trang chủ, tìm kiếm/lọc/sắp xếp/phân trang sách, xem chi tiết sách, giỏ hàng (`Redux Toolkit`), đặt hàng (tự động trừ tồn kho), lịch sử đơn hàng & hủy đơn (tự động hoàn tồn kho).
- **Quản trị viên (Admin):** Dashboard thống kê, CRUD Danh mục sách, CRUD Sách, quản lý & cập nhật trạng thái Đơn hàng, quản lý Người dùng (phân quyền, khóa/mở khóa).

## 3. Hướng dẫn cài đặt & chạy dự án

### Bước 1: Cấu hình biến môi trường
Tạo file `.env` dựa trên `.env.example` ở cả 2 thư mục:
- `backend/.env` (điền `MONGO_URI` và `JWT_SECRET`)
- `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`)

### Bước 2: Chạy Backend
```bash
cd backend
npm install
npm run seed   # (Tùy chọn) Tạo tài khoản mẫu & dữ liệu sách mẫu
npm run dev
```
Tài khoản mẫu sau khi chạy `npm run seed`:
- **Admin:** `admin@bookstore.vn` / `123456`
- **User:** `user@bookstore.vn` / `123456`

### Bước 3: Chạy Frontend
```bash
cd frontend
npm install
npm run dev
```
Truy cập ứng dụng tại: `http://localhost:5173`

## 4. Phân công nhóm (2 thành viên — chia theo chức năng dọc FE → API → DB)
| Thành viên | Phụ trách | Chức năng CRUD chính |
| :--- | :--- | :--- |
| **Thành viên 1 (Trưởng nhóm)** | Xác thực (`AuthContext`, `RouteBaoVe`, JWT, bcrypt), Trang chủ, Danh sách & Chi tiết sách, Admin Danh mục & Sách, Deploy | CRUD Sách & Danh mục |
| **Thành viên 2** | Giỏ hàng (`Redux Toolkit`), Đặt hàng (trừ tồn kho), Lịch sử & Hủy đơn (hoàn tồn kho), Admin Đơn hàng, Quản lý Người dùng, Dashboard thống kê | CRUD/Xử lý Đơn hàng & Quản lý Người dùng |
