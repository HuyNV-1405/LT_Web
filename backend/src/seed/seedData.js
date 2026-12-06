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
        image: '/images/books/vi-vua-hiem-ac.jpg',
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
        image: '/images/books/hen-gap-lai-quoc-vuong.jpg',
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
        image: '/images/books/anh-den-ki-ao.jpg',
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
        image: '/images/books/phai-long-voi-co-don.jpg',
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
        image: '/images/books/trai-tim-mai-hien.jpg',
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
        image: '/images/books/ban-chat-tinh-yeu.jpg',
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
        image: '/images/books/dan-ba-hu-ao.jpg',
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
        image: '/images/books/khoa-hoc-ai.jpg',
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
        image: '/images/books/nha-gia-kim.jpg',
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
        image: '/images/books/omniscient-reader.jpg',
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
        image: '/images/books/xuong-thu-cong.jpg',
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
        image: '/images/books/vuon-bach-thu.jpg',
        description: 'Câu chuyện hài hước, ấm áp về chàng trai tiếp quản vườn bách thú kỳ lạ.',
      },
      // === Bổ sung Sách Văn Học (+3 -> 5 cuốn) ===
      {
        title: 'Sách - Sứ Mệnh Hail Mary',
        author: 'Andy Weir',
        publisher: 'NXB Dân Trí',
        price: 146300,
        originalPrice: 209000,
        stock: 24,
        category: categories[2]._id,
        image: '/images/books/su-menh-hail-mary.jpg',
        description: 'Tiểu thuyết khoa học viễn tưởng nghẹt thở về sứ mệnh giải cứu Trái Đất giữa không gian sâu thẳm.',
      },
      {
        title: 'Sách - Hoàng Tử Tàn Nhẫn',
        author: 'Holly Black',
        publisher: 'NXB Dân Trí',
        price: 167300,
        originalPrice: 239000,
        stock: 19,
        category: categories[2]._id,
        image: '/images/books/hoang-tu-tan-nhan.jpg',
        description: 'Cuộc chiến quyền lực đầy mưu lược nơi vương quốc Tiên tộc kỳ ảo.',
      },
      {
        title: 'Sách - Đêm Kinh Hoàng Cùng Bộ Xương',
        author: 'Derek Landy',
        publisher: 'NXB Hà Nội',
        price: 111300,
        originalPrice: 159000,
        stock: 22,
        category: categories[2]._id,
        image: '/images/books/dem-kinh-hoang-bo-xuong.jpg',
        description: 'Chuyến phiêu lưu kỳ bí kết hợp yếu tố hài hước đen và phép thuật lôi cuốn.',
      },
      // === Bổ sung Sách Tâm Lý - Trinh Thám (+2 -> 4 cuốn) ===
      {
        title: 'Sách - 8 Vụ Án Hoàn Hảo: Vạch Trần Tâm Lý Kẻ Phạm Tội',
        author: 'Peter Swanson',
        publisher: 'NXB Dân Trí',
        price: 101500,
        originalPrice: 145000,
        stock: 15,
        category: categories[1]._id,
        image: '/images/books/8-vu-an-hoan-hao.jpg',
        description: 'Chuỗi án mạng bí ẩn lấy cảm hứng từ danh sách tám vụ án hoàn hảo trong văn học trinh thám.',
      },
      {
        title: 'Sách - Alice Ở Xứ Sở Tội Lỗi',
        author: 'Christina Henry',
        publisher: 'NXB Văn Học',
        price: 97300,
        originalPrice: 139000,
        stock: 20,
        category: categories[1]._id,
        image: '/images/books/alice-o-xu-so-toi-loi.jpg',
        description: 'Phiên bản trinh thám tăm tối và rùng rợn về hành trình trốn thoát khỏi xứ sở đầy cạm bẫy.',
      },
      // === Bổ sung Sách Kỹ Năng (+3 -> 4 cuốn) ===
      {
        title: 'Sách - "Lạc" Giữa Tần Số Chữa Lành',
        author: 'Hạ Vũ',
        publisher: 'NXB Thế Giới',
        price: 67900,
        originalPrice: 97000,
        stock: 34,
        category: categories[0]._id,
        image: '/images/books/lac-giua-tan-so-chua-lanh.jpg',
        description: 'Cẩm nang cân bằng cảm xúc, giải tỏa áp lực và kết nối lại với chính mình.',
      },
      {
        title: 'Sách - "Ngoại Tuyến" Trong Thế Giới Trực Tuyến',
        author: 'Cal Newport',
        publisher: 'NXB Công Thương',
        price: 97300,
        originalPrice: 139000,
        stock: 27,
        category: categories[0]._id,
        image: '/images/books/ngoai-tuyen-the-gioi-truc-tuyen.jpg',
        description: 'Phương pháp tối giản kỹ thuật số giúp lấy lại sự tập trung và làm chủ thời gian.',
      },
      {
        title: 'Sách - "Sơ Cứu" Cảm Xúc',
        author: 'Guy Winch',
        publisher: 'NXB Thế Giới',
        price: 97300,
        originalPrice: 139000,
        stock: 29,
        category: categories[0]._id,
        image: '/images/books/so-cuu-cam-xuc.jpg',
        description: 'Hướng dẫn thực tế giúp vượt qua tổn thương tinh thần, thất bại và nỗi lo âu hàng ngày.',
      },
      // === Bổ sung Sách Thiếu Nhi (+3 -> 4 cuốn) ===
      {
        title: 'Sách - Bộ Sách: Con Có Thể Tự Bảo Vệ Mình',
        author: 'Nhật An',
        publisher: 'NXB Kim Đồng',
        price: 177000,
        originalPrice: 225000,
        stock: 25,
        category: categories[3]._id,
        image: '/images/books/con-co-the-tu-bao-ve-minh.jpg',
        description: 'Bộ sách kỹ năng sống trực quan giúp trẻ nhận biết nguy hiểm và tự bảo vệ bản thân an toàn.',
      },
      {
        title: 'Sách - Bộ Sticker Bí Mật Sành Điệu Của Công Chúa',
        author: 'PTIT Kids',
        publisher: 'NXB Mỹ Thuật',
        price: 38500,
        originalPrice: 55000,
        stock: 45,
        category: categories[3]._id,
        image: '/images/books/sticker-bi-mat-cong-chua.jpg',
        description: 'Hơn 100 hình dán sáng tạo kích thích trí tưởng tượng và gu thẩm mỹ cho bé.',
      },
      {
        title: 'Sách - Tập Đánh Vần Tiếng Việt Theo Sơ Đồ Tư Duy',
        author: 'Cô Thu Hà',
        publisher: 'NXB Giáo Dục',
        price: 69300,
        originalPrice: 99000,
        stock: 36,
        category: categories[3]._id,
        image: '/images/books/tap-danh-van-tieng-viet.jpg',
        description: 'Giúp bé tiền tiểu học nắm vững quy tắc ghép vần nhanh chóng qua hình ảnh sinh động.',
      },
      // === Bổ sung Sách Ôn Thi - Ngoại Ngữ (+3 -> 4 cuốn) ===
      {
        title: 'Sách - (Song Ngữ) Không Sao Đâu, Lại Bắt Đầu Lại Thôi',
        author: 'Lục Bích',
        publisher: 'NXB Thanh Niên',
        price: 73500,
        originalPrice: 105000,
        stock: 30,
        category: categories[5]._id,
        image: '/images/books/song-ngu-khong-sao-dau.jpg',
        description: 'Sách song ngữ Việt - Anh giúp luyện đọc hiểu tiếng Anh tự nhiên qua những mẩu chuyện tích cực.',
      },
      {
        title: 'Sách - (Song Ngữ) Tạm Biệt Tôi Của Nhiều Năm Về Trước',
        author: 'Mộc Miên',
        publisher: 'NXB Thanh Niên',
        price: 55300,
        originalPrice: 79000,
        stock: 26,
        category: categories[5]._id,
        image: '/images/books/song-ngu-tam-biet-toi.jpg',
        description: 'Bổ sung vốn từ vựng và mẫu câu giao tiếp tiếng Anh giàu cảm xúc cho người học.',
      },
      {
        title: 'Sách - 109 Lời Nhắn Gửi Những Trái Tim Vụn Vỡ (Song Ngữ)',
        author: 'Thanh Trúc',
        publisher: 'NXB Thế Giới',
        price: 62300,
        originalPrice: 89000,
        stock: 29,
        category: categories[5]._id,
        image: '/images/books/109-loi-nhan-trai-tim.jpg',
        description: 'Tuyển tập 109 đoạn trích song ngữ ngắn gọn giúp trau dồi kỹ năng đọc dịch mỗi ngày.',
      },
      // === Bổ sung Light Novel - Manga Comic (+2 -> 6 cuốn) ===
      {
        title: 'Sách - Lúc Đó Tôi Đã Chuyển Sinh Thành Slime (Tập 12)',
        author: 'Fuse',
        publisher: 'NXB Hồng Đức',
        price: 112000,
        originalPrice: 160000,
        stock: 21,
        category: categories[4]._id,
        image: '/images/books/chuyen-sinh-thanh-slime.jpg',
        description: 'Tập 12 đầy kịch tính của series Light Novel dị giới nổi tiếng với trận chiến quy mô lớn.',
      },
      {
        title: 'Sách - Thiên Sứ Nhà Bên (Tập 6 - Bản Đặc Biệt)',
        author: 'Saekisan',
        publisher: 'NXB Kim Đồng',
        price: 94500,
        originalPrice: 135000,
        stock: 27,
        category: categories[4]._id,
        image: '/images/books/thien-su-nha-ben.jpg',
        description: 'Câu chuyện học đường ngọt ngào, ấm áp kèm phụ kiện bookmark dành riêng cho bản đặc biệt.',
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
