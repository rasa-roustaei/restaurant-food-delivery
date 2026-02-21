import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (food, quantity = 1) => {
        set((state) => {
          const existing = state.items.find(item => item.id === food.id);
          
          if (existing) {
            existing.quantity += quantity;
            toast.success(`تعداد ${food.name} در سبد خرید افزایش یافت`);
            return { items: [...state.items] };
          } else {
            toast.success(`${food.name} به سبد خرید اضافه شد`);
            return { 
              items: [...state.items, { ...food, quantity }] 
            };
          }
        });
      },
      
      removeItem: (foodId) => {
        set((state) => ({
          items: state.items.filter(item => item.id !== foodId)
        }));
        toast.success('آیتم از سبد خرید حذف شد');
      },
      
      updateQuantity: (foodId, quantity) => {
        if (quantity < 1) return;
        
        set((state) => ({
          items: state.items.map(item =>
            item.id === foodId ? { ...item, quantity } : item
          )
        }));
      },
      
      clearCart: () => {
        set({ items: [] });
      },
      
      getTotal: () => {
        const items = get().items;
        return items.reduce((sum, item) => 
          sum + (item.final_price * item.quantity), 0
        );
      },
      
      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          return str ? JSON.parse(str) : null;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => {
          localStorage.removeItem(name);
        },
      },
    }
  )
);

export default useCartStore;