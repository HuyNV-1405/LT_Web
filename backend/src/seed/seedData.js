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
      { name: 'Nguyễn Văn Huy', email: 'admin@bookstore.vn', password: adminPassword, role: 'admin' },
      { name: 'Phạm Xuân Kỳ', email: 'user@bookstore.vn', password: userPassword, role: 'user' },
    ]);

    const categories = await Category.insertMany([
      { name: 'Sách Kỹ Năng', description: 'Phát triển bản thân, giao tiếp và quản lý thời gian' },
      { name: 'Sách Tâm Lý - Trinh Thám', description: 'Tâm lý học hành vi và tiểu thuyết trinh thám' },
      { name: 'Sách Văn Học', description: 'Tiểu thuyết, truyện ngắn trong và ngoài nước' },
      { name: 'Sách Thiếu Nhi', description: 'Truyện tranh, sách kỹ năng và sáng tạo cho bé' },
      { name: 'Light Novel - Manga Comic', description: 'Light novel và truyện tranh bản quyền' },
      { name: 'Sách Ôn Thi - Ngoại Ngữ', description: 'Tài liệu ôn thi và học ngoại ngữ hiệu quả' },
      { name: 'Sách Tình Cảm Gia Đình', description: 'Những câu chuyện chữa lành và gia đình' },
    ]);

    await Book.insertMany([
      {
        title: 'Sách - Vị Vua Hiếm Ác',
        author: 'Holly Black',
        publisher: 'NXB Dân Trí',
        price: 146300,
        originalPrice: 209000,
        stock: 25,
        category: categories[4]._id,
        image: 'https://placehold.co/360x360/0f2942/e0f2fe?text=Vi+Vua+Hiem+Ac',
        description: 'Tác phẩm kỳ ảo bán chạy toàn cầu với những âm mưu hoàng tộc đầy kịch tính.',
      },
      {
        title: 'Sách - Hẹn Gặp Lại, Quốc Vương Của Tôi (Tập 7)',
        author: 'Sora',
        publisher: 'NXB Hà Nội',
        price: 161400,
        originalPrice: 269000,
        stock: 18,
        category: categories[4]._id,
        image: 'https://placehold.co/360x360/3b2314/fef3c7?text=Hen+Gap+Lai+Tap+7',
        description: 'Tiếp nối hành trình cảm xúc đầy bất ngờ trong tập 7 phiên bản bìa đặc biệt.',
      },
      {
        title: 'Sách - Ánh Đèn Kì Ảo Của Nữ Thần Bóng Đêm (Tập 2)',
        author: 'Kan Takahama',
        publisher: 'NXB Dân Trí',
        price: 77700,
        originalPrice: 111000,
        stock: 30,
        category: categories[4]._id,
        image: 'https://placehold.co/360x360/d8f3dc/1b4332?text=Anh+Den+Ki+Ao',
        description: 'Tập 2 không chỉ xoay quanh những món đồ kỳ diệu, mà còn hé lộ bí mật quá khứ, tình bạn và những hy sinh thầm lặng.',
      },
      {
        title: 'Sách - Phải Lòng Với Cô Đơn (TB 2026)',
        author: 'Kulzsc',
        publisher: 'NXB Thế Giới',
        price: 83300,
        originalPrice: 119000,
        stock: 42,
        category: categories[0]._id,
        image: 'https://placehold.co/360x360/fef9c3/713f12?text=Phai+Long+Voi+Co+Don',
        description: 'Cuốn sách mang đến góc nhìn dịu dàng về nỗi cô đơn và cách yêu thương chính mình.',
      },
      {
        title: 'Sách - Trái Tim Cũng Cần Một Mái Hiên',
        author: 'Hạ Mer',
        publisher: 'NXB Văn Học',
        price: 84000,
        originalPrice: 120000,
        stock: 22,
        category: categories[6]._id,
        image: 'https://placehold.co/360x360/ecfccb/365314?text=Trai+Tim+Mai+Hien',
        description: 'Những trang viết chữa lành dành cho trái tim mệt mỏi giữa nhịp sống hối hả.',
      },
      {
        title: 'Sách - Bản Chất Tình Yêu',
        author: 'Robert J. Sternberg',
        publisher: 'NXB Thế Giới',
        price: 102200,
        originalPrice: 146000,
        stock: 16,
        category: categories[1]._id,
        image: 'https://placehold.co/360x360/7f1d1d/fee2e2?text=Ban+Chat+Tinh+Yeu',
        description: 'Phân tích tâm lý học sâu sắc về ba yếu tố cấu thành tình yêu bền vững.',
      },
      {
        title: 'Sách - Đàn Bà Hư Ảo',
        author: 'Higashino Keigo',
        publisher: 'NXB Hội Nhà Văn',
        price: 108500,
        originalPrice: 155000,
        stock: 14,
        category: categories[1]._id,
        image: 'https://placehold.co/360x360/fef08a/854d0e?text=Dan+Ba+Hu+Ao',
        description: 'Tiểu thuyết trinh thám tâm lý lôi cuốn với cú twist khó đoán đến trang cuối.',
      },
      {
        title: 'Sách - Khóa Học Cấp Tốc Về AI Dành Cho Người Mới',
        author: 'Alex Chen',
        publisher: 'NXB Công Thương',
        price: 83300,
        originalPrice: 119000,
        stock: 35,
        category: categories[5]._id,
        image: 'https://placehold.co/360x360/1e3a8a/dbeafe?text=Khoa+Hoc+AI',
        description: 'Cẩm nang thực hành trí tuệ nhân tạo ứng dụng trong học tập và công việc.',
      },
      {
        title: 'Sách - Nhà Giả Kim (Bản Đặc Biệt)',
        author: 'Paulo Coelho',
        publisher: 'NXB Hội Nhà Văn',
        price: 79000,
        originalPrice: 109000,
        stock: 28,
        category: categories[2]._id,
        image: 'https://placehold.co/360x360/9a3412/ffedd5?text=Nha+Gia+Kim',
        description: 'Hành trình theo đuổi vận mệnh và lắng nghe trái tim của chàng chăn cừu Santiago.',
      },
      {
        title: 'Sách - Combo Omniscient Reader Viewpoint',
        author: 'Sing Shong',
        publisher: 'NXB Dân Trí',
        price: 314300,
        originalPrice: 449000,
        stock: 0,
        category: categories[4]._id,
        image: 'https://placehold.co/360x360/7c2d12/fed7aa?text=Omniscient+Reader',
        description: 'Phiên bản combo giới hạn được săn đón nhất năm (hiện đang tạm hết hàng).',
      },
      {
        title: 'Sách - Bộ Xưởng Thủ Công Sáng Tạo Cho Bé',
        author: 'PTIT Kids',
        publisher: 'NXB Mỹ Thuật',
        price: 99000,
        originalPrice: 145000,
        stock: 50,
        category: categories[3]._id,
        image: 'https://placehold.co/360x360/fef3c7/92400e?text=Xuong+Thu+Cong',
        description: 'Hoạt động phát triển tư duy và khéo léo cho bé mọi dịp đặc biệt.',
      },
      {
        title: 'Sách - Năm Ấy Tôi Mở Vườn Bách Thú (Combo)',
        author: 'Lạp Miên Hoa Đường',
        publisher: 'NXB Văn Học',
        price: 233400,
        originalPrice: 389000,
        stock: 12,
        category: categories[2]._id,
        image: 'https://placehold.co/360x360/dcfce7/14532d?text=Vuon+Bach+Thu',
        description: 'Câu chuyện hài hước, ấm áp về chàng trai tiếp quản vườn bách thú kỳ lạ.',
      },
    ]);

    console.log('Seed dữ liệu mẫu PTIT Books thành công!');
    console.log('Admin: admin@bookstore.vn / 123456');
    console.log('User:  user@bookstore.vn / 123456');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi seed dữ liệu:', error);
    process.exit(1);
  }
};

seed();
