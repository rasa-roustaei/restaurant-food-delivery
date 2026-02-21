import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';

const Cart = () => {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  
  const subtotal = getTotal();
  const deliveryFee = items.length > 0 ? 20000 : 0; // Should come from restaurant
  const total = subtotal + deliveryFee;
  
  if (items.length === 0) {
    return (
      <div className="container-custom py-16 text-center">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-4">سبد خرید خالی است</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            برای شروع سفارش، به صفحه رستوران‌ها بروید
          </p>
          <Link to="/restaurants" className="btn-primary inline-flex items-center">
            <ArrowLeftIcon className="w-5 h-5 ml-2" />
            مشاهده رستوران‌ها
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-bold mb-8">سبد خرید</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card p-4"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.category_name}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center border rounded-lg dark:border-gray-600">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 border-x dark:border-gray-600">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      +
                    </button>
                  </div>
                  
                  <div className="text-left min-w-[100px]">
                    <div className="font-bold text-primary-500">
                      {item.final_price * item.quantity} تومان
                    </div>
                    {item.discount_percent > 0 && (
                      <div className="text-xs text-gray-400 line-through">
                        {item.price * item.quantity} تومان
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          
          <button
            onClick={clearCart}
            className="text-red-500 hover:text-red-600 text-sm"
          >
            حذف همه موارد
          </button>
        </div>
        
        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">خلاصه سفارش</h2>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">جمع کل:</span>
                <span>{subtotal} تومان</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">هزینه ارسال:</span>
                <span>{deliveryFee} تومان</span>
              </div>
              <div className="border-t dark:border-gray-700 pt-3 mt-3">
                <div className="flex justify-between font-bold">
                  <span>قابل پرداخت:</span>
                  <span className="text-primary-500">{total} تومان</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => {
                if (!isAuthenticated()) {
                  navigate('/login?redirect=checkout');
                } else {
                  navigate('/checkout');
                }
              }}
              className="btn-primary w-full py-3 text-lg"
            >
              ادامه فرآیند خرید
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;