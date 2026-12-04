import { createSlice } from '@reduxjs/toolkit';

const CART_STORAGE_KEY = 'bookstore_cart';

const sanitizeStock = (value) => {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const sanitizeQuantity = (value, fallback = 1) => {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
};

const normalizeStoredItem = (item) => {
  if (!item || typeof item !== 'object') return null;

  const bookId = typeof item.book === 'string' ? item.book.trim() : '';
  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const price = Number(item.price);
  const stock = sanitizeStock(item.stock);

  if (!bookId || !title || !Number.isFinite(price) || price < 0 || stock <= 0) {
    return null;
  }

  return {
    book: bookId,
    title,
    price,
    image: typeof item.image === 'string' ? item.image : '',
    stock,
    quantity: Math.min(sanitizeQuantity(item.quantity, 1), stock),
  };
};

const loadCartFromStorage = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const merged = new Map();
    for (const rawItem of parsed) {
      const normalized = normalizeStoredItem(rawItem);
      if (!normalized) continue;
      const existing = merged.get(normalized.book);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + normalized.quantity, normalized.stock);
      } else {
        merged.set(normalized.book, normalized);
      }
    }
    return Array.from(merged.values());
  } catch {
    return [];
  }
};

const saveCartToStorage = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or restricted browser storage errors
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCartFromStorage(),
  },
  reducers: {
    addToCart: (state, action) => {
      const { book, quantity = 1 } = action.payload || {};
      const bookId = typeof book?._id === 'string' ? book._id.trim() : '';
      if (!bookId) return;

      const stock = sanitizeStock(book.stock);
      const existingIndex = state.items.findIndex((item) => item.book === bookId);

      if (stock <= 0) {
        if (existingIndex !== -1) {
          state.items.splice(existingIndex, 1);
          saveCartToStorage(state.items);
        }
        return;
      }

      const price = Number(book.price);
      if (!Number.isFinite(price) || price < 0) return;

      const safeAddQty = sanitizeQuantity(quantity, 1);
      const title = typeof book.title === 'string' && book.title.trim() ? book.title.trim() : '';
      const image = typeof book.image === 'string' ? book.image : '';

      if (existingIndex !== -1) {
        const existing = state.items[existingIndex];
        const currentQty = sanitizeQuantity(existing.quantity, 1);
        existing.quantity = Math.min(currentQty + safeAddQty, stock);
        existing.stock = stock;
        existing.price = price;
        if (title) existing.title = title;
        existing.image = image || existing.image || '';
      } else {
        if (!title) return;
        state.items.push({
          book: bookId,
          title,
          price,
          image,
          stock,
          quantity: Math.min(safeAddQty, stock),
        });
      }

      saveCartToStorage(state.items);
    },
    updateQuantity: (state, action) => {
      const { bookId, quantity } = action.payload || {};
      const index = state.items.findIndex((i) => i.book === bookId);
      if (index === -1) return;

      const item = state.items[index];
      const stock = sanitizeStock(item.stock);
      if (stock <= 0) {
        state.items.splice(index, 1);
        saveCartToStorage(state.items);
        return;
      }

      const safeQty = sanitizeQuantity(quantity, 1);
      item.stock = stock;
      item.quantity = Math.max(1, Math.min(safeQty, stock));
      saveCartToStorage(state.items);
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
