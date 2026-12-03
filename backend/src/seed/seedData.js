import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Book from '../models/Book.js';

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([User.deleteMany(), Category.deleteMany(), Book.deleteMany()]);

    const adminPassword = await bcrypt.hash('123456', 10);
    const userPassword = await bcrypt.hash('123456', 10);

    await User.insertMany([
      { name: 'Quản trị viên', email: 'admin@bookstore.vn', password: adminPassword, role: 'admin' },
      { name: 'Nguyễn Văn A', email: 'user@bookstore.vn', password: userPassword, role: 'user' },
    ]);

    const categories = await Category.insertMany([
      { name: 'Văn học', description: 'Tiểu thuyết, truyện ngắn trong và ngoài nước' },
      { name: 'Kỹ năng sống', description: 'Sách phát triển bản thân, tư duy và thói quen' },
      { name: 'Công nghệ thông tin', description: 'Lập trình, khoa học máy tính và kỹ thuật phần mềm' },
      { name: 'Kinh tế', description: 'Quản trị kinh doanh, tài chính và khởi nghiệp' },
    ]);

    await Book.insertMany([
      {
        title: 'Nhà Giả Kim',
        author: 'Paulo Coelho',
        price: 79000,
        stock: 25,
        category: categories[0]._id,
        description: 'Hành trình theo đuổi vận mệnh và lắng nghe trái tim của chàng chăn cừu Santiago.',
      },
      {
        title: 'Đắc Nhân Tâm',
        author: 'Dale Carnegie',
        price: 86000,
        stock: 40,
        category: categories[1]._id,
        description: 'Nghệ thuật thu phục lòng người và giao tiếp hiệu quả trong cuộc sống.',
      },
      {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        price: 320000,
        stock: 15,
        category: categories[2]._id,
        description: 'Cẩm nang viết mã nguồn sạch, dễ bảo trì cho lập trình viên chuyên nghiệp.',
      },
      {
        title: 'Tư Duy Nhanh Và Chậm',
        author: 'Daniel Kahneman',
        price: 195000,
        stock: 18,
        category: categories[3]._id,
        description: 'Khám phá hai hệ thống tư duy chi phối mọi quyết định của con người.',
      },
    ]);

    console.log('Seed dữ liệu mẫu thành công!');
    console.log('Admin: admin@bookstore.vn / 123456');
    console.log('User:  user@bookstore.vn / 123456');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi seed dữ liệu:', error);
    process.exit(1);
  }
};

seed();
