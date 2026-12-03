import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên sách'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Vui lòng nhập tên tác giả'],
      trim: true,
    },
    publisher: {
      type: String,
      default: 'NXB Dân Trí',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Vui lòng nhập giá bán'],
      min: [0, 'Giá bán không được âm'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Giá bìa không được âm'],
      default: 0,
    },
    stock: {
      type: Number,
      required: [true, 'Vui lòng nhập số lượng tồn kho'],
      min: [0, 'Tồn kho không được âm'],
      default: 0,
    },
    image: {
      type: String,
      default: 'https://placehold.co/320x320/f8fafc/8f191a?text=PTIT+Books',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Vui lòng chọn danh mục sách'],
    },
  },
  { timestamps: true }
);

const Book = mongoose.model('Book', bookSchema);
export default Book;
