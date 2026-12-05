# Hướng Dẫn Làm Việc Nhóm & Quy Chuẩn Dự Án — PTIT Books

Tài liệu này giúp các thành viên trong nhóm (**Nguyễn Văn Huy — TV1** và **Phạm Xuân Kỳ — TV2**) code đồng bộ về **giao diện, API, cấu trúc code và quy trình Git**, hạn chế tối đa xung đột (conflict).

---

## 1. Cách cài đặt sau khi Clone repo

```powershell
git clone https://github.com/HuyNV-1405/LT_Web.git
cd LT_Web
```

### Tạo file `.env` (file `.env` KHÔNG được đẩy lên Git)
1. Copy `backend/.env.example` → đổi tên thành `backend/.env` và **nhắn Trưởng nhóm (Huy) lấy chuỗi `MONGO_URI` (MongoDB Atlas)** để cả 2 dùng chung 1 database.
2. Copy `frontend/.env.example` → đổi tên thành `frontend/.env` (giữ nguyên `VITE_API_URL=http://localhost:5000/api`).

### Cài dependencies và chạy
```powershell
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```
*(Không cần chạy `npm run seed` nếu database chung đã có dữ liệu).*

---

## 2. Quy chuẩn Giao diện & Màu sắc (PTIT Books)

Tất cả các trang mới hoặc chỉnh sửa **bắt buộc dùng đúng bảng màu và style** dưới đây để đồng bộ toàn web:

| Thành phần | Mã màu / Class Tailwind | Cách dùng |
| :--- | :--- | :--- |
| **Đỏ đô chủ đạo** | `#8f191a` (hover: `#741314`) | Tiêu đề trang (`uppercase font-extrabold text-[#8f191a]`), nút chính, nút phụ viền đỏ, sidebar active |
| **Đỏ nhấn (Action / Giá)** | `#d70018` (hover: `#b50014`) | Giá bán, nút `MUA NGAY` / `ĐẶT HÀNG`, nút xóa, badge giảm giá |
| **Vàng nhấn** | `#facc15` | Logo `PB`, chữ nổi bật trên nền đỏ đô |
| **Nền tổng thể** | `#f5f5f5` | Nền toàn trang (`bg-[#f5f5f5]`) |
| **Card / Khung nội dung** | `bg-white border border-slate-200 rounded-md` | Mọi khối nội dung, bảng dữ liệu, form |
| **Chữ chính / phụ** | `#222222` / `text-slate-500` | Tiêu đề, nội dung và nhãn phụ |

### Quy chuẩn màu Badge trạng thái đơn hàng (dùng thống nhất ở cả Khách & Admin)
- `pending` (**Chờ xác nhận**): `bg-amber-100 text-amber-800`
- `confirmed` (**Xác nhận & Đóng hàng**): `bg-indigo-100 text-indigo-800`
- `shipping` (**Đang giao**): `bg-blue-100 text-blue-800`
- `completed` (**Hoàn tất**): `bg-emerald-100 text-emerald-800`
- `cancelled` (**Đã hủy**): `bg-rose-100 text-rose-800`

### Quy chuẩn nút & input
- **Input / Select:** `rounded border border-slate-300 px-3 py-2 text-sm focus:border-[#8f191a] focus:outline-none`
- **Nút chính:** `rounded bg-[#8f191a] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#741314]`
- **Nút hành động mạnh (Đặt hàng / Mua ngay):** `rounded bg-[#d70018] px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#b50014]`

---

## 3. Quy chuẩn gọi API & Quản lý State

### Bắt buộc dùng Axios instance có sẵn
- **KHÔNG** gọi trực tiếp `fetch('http://localhost:5000/...')` hay `axios.get('http://localhost:5000/...')`.
- Luôn import từ `frontend/src/services/api.js`:
  ```js
  import api from '../../services/api';
  const { data } = await api.get('/orders/my-orders');
  ```
- Instance `api` đã tự động gắn `VITE_API_URL` và tự đính kèm header `Authorization: Bearer <token>`.

### Quản lý State
- **Đăng nhập / User hiện tại:** Dùng `useAuth()` từ `frontend/src/context/AuthContext.jsx`.
- **Giỏ hàng:** Dùng Redux Toolkit từ `frontend/src/store/cartSlice.js` (`addToCart`, `updateQuantity`, `removeFromCart`, `clearCart`, `selectCartItems`, `selectCartCount`, `selectCartTotal`).

---

## 4. Phạm vi File & API của Thành viên 2 (Phạm Xuân Kỳ)

Để tránh conflict Git, mỗi thành viên chỉ chỉnh sửa các file thuộc chức năng mình phụ trách:

### Các file thuộc phần Thành viên 2
- **Frontend:**
  - `frontend/src/store/cartSlice.js` (Giỏ hàng Redux + localStorage)
  - `frontend/src/pages/customer/CartPage.jsx` (Trang giỏ hàng)
  - `frontend/src/pages/customer/CheckoutPage.jsx` (Trang đặt hàng)
  - `frontend/src/pages/customer/MyOrdersPage.jsx` (Lịch sử & hủy đơn cá nhân)
  - `frontend/src/pages/admin/AdminOrdersPage.jsx` (Quản lý đơn hàng Admin)
  - `frontend/src/pages/admin/DashboardPage.jsx` (Thống kê tổng quan Admin)
- **Backend:**
  - `backend/src/models/Order.js`
  - `backend/src/controllers/orderController.js` & `backend/src/routes/orderRoutes.js`
  - `backend/src/controllers/dashboardController.js` & `backend/src/routes/dashboardRoutes.js`

### Danh sách API phần Thành viên 2
| Method | Endpoint | Quyền | Chức năng |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | User đăng nhập | Tạo đơn hàng mới & tự động trừ tồn kho |
| `GET` | `/api/orders/my-orders` | User đăng nhập | Lấy danh sách đơn hàng của bản thân |
| `PATCH` | `/api/orders/:id/cancel` | User đăng nhập | Hủy đơn ở trạng thái `pending` & hoàn tồn kho |
| `GET` | `/api/orders?status=` | Admin | Xem toàn bộ đơn hàng (có lọc theo `status`) |
| `PATCH` | `/api/orders/:id/status` | Admin | Cập nhật trạng thái đơn (hoàn kho nếu chuyển `cancelled`) |
| `GET` | `/api/dashboard/stats` | Admin | Thống kê doanh thu, đơn theo trạng thái, đầu sách, tồn kho |

*(Nếu cần sửa file dùng chung như `App.jsx`, `Navbar.jsx`, `Book.js`, hãy báo trước với thành viên còn lại).*

---

## 5. Quy trình Git để không bị mất code / Conflict

1. **Tạo nhánh riêng cho mỗi chức năng** (không code trực tiếp lên `main`):
   ```powershell
   git checkout main
   git pull origin main
   git checkout -b feat/tv2-cart-checkout
   ```
2. **Đặt tên commit chuẩn (tiếng Việt sau tiền tố):**
   - `feat(tv2): hoàn thiện giao diện giỏ hàng và trang đặt hàng`
   - `style(tv2): đồng bộ màu đỏ đô PTIT Books cho trang đơn hàng và dashboard`
   - `fix(tv2): sửa lỗi hoàn tồn kho khi admin hủy đơn hàng`
3. **Đẩy nhánh riêng lên GitHub & tạo Pull Request vào `main`:**
   ```powershell
   git push -u origin feat/tv2-cart-checkout
   ```
4. **Tuyệt đối không commit file `.env` hoặc thư mục `node_modules`.**
