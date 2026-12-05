# PTIT Books — Cửa Hàng Sách Trực Tuyến

Bài tập lớn cuối kỳ môn **Lập trình Web** (Học viện Công nghệ Bưu chính Viễn thông — PTIT).  
Ứng dụng web fullstack bán sách trực tuyến được xây dựng theo kiến trúc **MERN (MongoDB, Express, React, Node.js)**.

---

## 1. Công nghệ sử dụng

- **Frontend (`frontend/`):**
  - React, Vite, React Router, Tailwind CSS, Lucide Icons
  - Quản lý trạng thái: **React Context API** (`AuthContext` cho đăng nhập & phân quyền) kết hợp **Redux Toolkit** (`cartSlice` cho giỏ hàng, đồng bộ `localStorage`)
  - Giao tiếp API: Axios instance tự động đính kèm JWT (`Bearer Token`)
- **Backend (`backend/`):**
  - Node.js, Express (REST API chuẩn HTTP method & status code, Middleware xử lý lỗi tập trung)
  - Xác thực & bảo mật: **JWT (`jsonwebtoken`)**, mã hóa mật khẩu **`bcryptjs`**, phân quyền `user` / `admin`
- **Cơ sở dữ liệu:**
  - **MongoDB & Mongoose** gồm **5 collections có quan hệ**:
    - `Users` (tài khoản, phân quyền `user`/`admin`, trạng thái khóa)
    - `Categories` (danh mục sách, thứ tự hiển thị `order`)
    - `Books` (tham chiếu `Category`, giá bán, giá bìa gốc, tồn kho, ảnh bìa)
    - `Orders` (tham chiếu `User` và `Books`, 5 trạng thái xử lý)
    - `HomeConfigs` (cấu hình banner trang chủ, danh sách Flash Sale & Sản phẩm bán chạy tham chiếu `Books`)

---

## 2. Chức năng chính

### Chung & Xác thực
- Đăng ký tài khoản mới (kiểm tra trùng email, mã hóa mật khẩu bằng `bcrypt`).
- Đăng nhập (hỗ trợ cả popup đăng nhập nhanh trên Header và trang đăng nhập đầy đủ), cấp phát `JWT`.
- Lưu phiên đăng nhập qua `AuthContext`, bảo vệ đường dẫn trên giao diện bằng `RouteBaoVe` và middleware `verifyToken` / `requireAdmin` trên server.

### Phân hệ Khách hàng (Customer)
- **Trang chủ:** Menu danh mục dọc, slider 3 khu vực banner khuyến mãi, khối **Flash Sale**, khối **Sản phẩm bán chạy**, các khung sách theo từng danh mục (trượt ngang `←` `→`), thương hiệu nổi bật.
- **Danh mục & Tìm kiếm / Lọc sách:** Tìm kiếm theo tên sách hoặc tác giả, lọc theo danh mục thể loại, lọc theo khoảng giá, sắp xếp (mới nhất, giá tăng/giảm) và phân trang.
- **Xem chi tiết sách:** Ảnh bìa, phần trăm giảm giá, giá bán/giá bìa, số lượng tồn kho thực tế, chọn số lượng, sao chép mã vận chuyển và mô tả chi tiết.
- **Quản lý giỏ hàng (`Redux Toolkit`):** Hiệu ứng bay vào giỏ hàng (*Fly-to-Cart*), tăng/giảm số lượng giới hạn theo tồn kho, xóa từng sản phẩm hoặc xóa toàn bộ giỏ, tự tính tổng tiền, lưu `localStorage`.
- **Đặt hàng (Checkout):** Nhập thông tin nhận hàng (validate số điện thoại), chọn phương thức thanh toán (`COD` / `Chuyển khoản`), tạo đơn hàng và tự động trừ tồn kho nguyên tử (có rollback nếu lỗi).
- **Quản lý đơn hàng cá nhân:** Xem lịch sử & theo dõi tiến độ 5 trạng thái (`Chờ xác nhận` → `Xác nhận & Đóng hàng` → `Đang giao` → `Hoàn tất` / `Đã hủy`), tự hủy đơn ở trạng thái `Chờ xác nhận` và tự động hoàn lại tồn kho.

### Phân hệ Quản trị viên (Admin)
- **Thống kê tổng quan (Dashboard):** Lọc theo **Ngày / Tuần / Tháng trong năm** (mặc định ngày hiện tại), xem Tổng doanh thu (tính từ đơn đã xác nhận & đóng hàng), tổng đầu sách, tồn kho, khách hàng, 5 thẻ trạng thái đơn hàng (bấm vào lọc thẳng sang Quản lý Đơn hàng) và **2 biểu đồ cột 5 trạng thái riêng biệt** (Doanh thu & Số đơn hàng).
- **Quản lý Danh mục sách (CRUD):** Thêm, sửa, xóa (chặn xóa khi danh mục còn sách) và sắp xếp thứ tự hiển thị (`↑` / `↓`).
- **Quản lý Sách (CRUD):** Tìm kiếm & lọc nhanh, thêm/sửa/xóa sách, hỗ trợ tải ảnh bìa trực tiếp từ máy tính hoặc nhập URL ảnh.
- **Quản lý Đơn hàng:** Thanh tab trạng thái kèm số đếm, tìm kiếm theo mã đơn/tên/SĐT/email, lọc theo thời gian, phân trang (10 đơn/trang) và cập nhật trạng thái một chiều (tự động hoàn tồn kho nếu hủy đơn).
- **Quản lý Người dùng:** Xem danh sách tài khoản, phân quyền `user` / `admin`, khóa/mở khóa tài khoản.
- **Giao diện Trang chủ:** Tải/kéo-thả ảnh cho 3 khu vực banner chính và chọn/sắp xếp tối đa 10 sản phẩm *Flash Sale*, 10 sản phẩm *Sản phẩm bán chạy*.

---

## 3. Hướng dẫn cài đặt & chạy dự án

### Yêu cầu môi trường
- Node.js `>= 18`
- MongoDB (local hoặc MongoDB Atlas)

### Bước 1: Clone dự án & cấu hình biến môi trường
```bash
git clone https://github.com/HuyNV-1405/LT_Web.git
cd LT_Web
```
Tạo file `.env` từ file mẫu `.env.example` ở cả 2 thư mục:
- `backend/.env`:
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/bookstore_db
  JWT_SECRET=thay_doi_chuoi_bi_mat_nay
  JWT_EXPIRES_IN=7d
  CLIENT_URL=http://localhost:5173
  ```
- `frontend/.env`:
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```

### Bước 2: Cài đặt & chạy Backend
```bash
cd backend
npm install
npm run seed   # Nạp dữ liệu mẫu (7 danh mục, 12 sách, 2 tài khoản) — chỉ chạy 1 lần đầu
npm run dev
```
Server chạy tại: `http://localhost:5000`

### Bước 3: Cài đặt & chạy Frontend
Mở một terminal mới:
```bash
cd frontend
npm install
npm run dev
```
Truy cập ứng dụng tại: `http://localhost:5173`

### Tài khoản mẫu (sau khi chạy `npm run seed`)
| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@bookstore.vn` | `123456` |
| **Khách hàng (User)** | `user@bookstore.vn` | `123456` |

---

## 4. Phân công nhóm (2 thành viên — chia theo chức năng dọc FE → API → CSDL)

| Thành viên | Chức năng phụ trách |
| :--- | :--- |
| **Nguyễn Văn Huy** (Thành viên 1 - Trưởng nhóm) | • Đăng ký & Đăng nhập<br>• Quản lý phiên & Phân quyền<br>• Danh mục & Tìm kiếm / Lọc sách<br>• Xem chi tiết sách<br>• Quản lý Danh mục sách (CRUD)<br>• Quản lý Sách (CRUD)<br>• Quản lý Người dùng<br>• Cấu hình Giao diện Trang chủ |
| **Phạm Xuân Kỳ** (Thành viên 2) | • Quản lý giỏ hàng (Redux Toolkit)<br>• Đặt hàng (Checkout)<br>• Quản lý đơn hàng cá nhân<br>• Thống kê tổng quan (Dashboard)<br>• Quản lý Đơn hàng |
