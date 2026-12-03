import { createSlice } from '@reduxjs/toolkit';

const loadCartFromStorage = () => {
  try {
    const data = localStorage.getItem('bookstore_cart');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveCartToStorage = (items) => {
  localStorage.setItem('bookstore_cart', JSON.stringify(items));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCartFromStorage(),
  },
  reducers: {
    addToCart: (state, action) => {
      const { book, quantity = 1 } = action.payload;
      const existing = state.items.find((item) => item.book === book._id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, book.stock);
        existing.quantity = nextQty;
        existing.stock = book.stock;
      } else if (book.stock > 0) {
        state.items.push({
          book: book._id,
          title: book.title,
          price: book.price,
          image: book.image,
          stock: book.stock,
          quantity: Math.min(quantity, book.stock),
        });
      }
      saveCartToStorage(state.items);
    },
    updateQuantity: (state, action) => {
      const { bookId, quantity } = action.payload;
      const item = state.items.find((i) => i.book === bookId);
      if (item) {
        item.quantity = Math.max(1, Math.min(quantity, item.stock));
        saveCartToStorage(state.items);
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.book !== action.payload);
      saveCartToStorage(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCartToStorage([]);
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export default cartSlice.reducer;
