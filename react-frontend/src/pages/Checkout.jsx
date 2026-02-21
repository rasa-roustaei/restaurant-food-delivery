import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCardIcon, MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline';
import useCartStore from '../store/cartStore';
import { orders } from '../services/api';
import toast from 'react-hot-toast';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    address: '',
    phone: '',
  });
  
  const subtotal = getTotal();
  const deliveryFee = items.length > 0 ? 20000 : 0;
  const total = subtotal + deliveryFee;
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (items.length === 0) {
      toast.error('سبد خرید خالی است');
      return;
    }
    
    setLoading(true);
    
    try {
      const firstItem = items[0];
      
      const orderData = {
        restaurant_id: firstItem.restaurant,
        items: items.map(item => ({
          food_id: item.id,
          quantity: item.quantity
        }))
      };
      
      const response = await orders.create(orderData);
      
      // Clear cart
      clearCart();
      
      toast.success('سفارش با موفقیت ثبت شد');
      navigate(`/order/${response.data.id}`);
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (items.length === 0) {
    navigate('/cart');
    return null;
  }
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-bold mb-8">تکمیل سفارش</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6"
          >
            <h2 className="text-xl font-bold mb-6">اطلاعات تحویل</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  آدرس تحویل
                </label>
                <div className="relative">
                  <MapPinIcon className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="input pr-10 min-h-[100px]"
                    placeholder="آدرس کامل خود را وارد کنید"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  شماره تماس
                </label>
                <div className="relative">
                  <PhoneIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="input pr-10"
                    placeholder="شماره تماس"
                    required
                  />
                </div>
              </div>
            </form>
          </motion.div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">خلاصه سفارش</h2>
            
            {/* Items */}
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.name} x{item.quantity}
                  </span>
                  <span>{item.final_price * item.quantity} تومان</span>
                </div>
              ))}
            </div>
            
            {/* Totals */}
            <div className="space-y-3 pt-4 border-t dark:border-gray-700">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">جمع کل:</span>
                <span>{subtotal} تومان</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">هزینه ارسال:</span>
                <span>{deliveryFee} تومان</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-3 border-t dark:border-gray-700">
                <span>قابل پرداخت:</span>
                <span className="text-primary-500">{total} تومان</span>
              </div>
            </div>
            
            {/* Payment Button */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary w-full py-3 mt-6 flex items-center justify-center gap-2"
            >
              <CreditCardIcon className="w-5 h-5" />
              {loading ? 'در حال ثبت سفارش...' : 'پرداخت و ثبت سفارش'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;