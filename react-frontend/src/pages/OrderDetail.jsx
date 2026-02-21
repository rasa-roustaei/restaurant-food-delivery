import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ClockIcon, 
  CurrencyDollarIcon, 
  BuildingStorefrontIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { orders } from '../services/api';
import toast from 'react-hot-toast';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchOrder();
    // Poll every 30 seconds
    const interval = setInterval(fetchOrder, 30000);
    return () => clearInterval(interval);
  }, [id]);
  
  const fetchOrder = async () => {
    try {
      const response = await orders.getOne(id);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCancel = async () => {
    if (!window.confirm('آیا از لغو سفارش اطمینان دارید؟')) {
      return;
    }
    
    try {
      await orders.cancel(id);
      toast.success('سفارش با موفقیت لغو شد');
      fetchOrder();
    } catch (error) {
      console.error('Cancel error:', error);
    }
  };
  
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500',
      confirmed: 'bg-blue-500',
      preparing: 'bg-purple-500',
      delivering: 'bg-orange-500',
      delivered: 'bg-green-500',
      canceled: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };
  
  const getStatusText = (status) => {
    const texts = {
      pending: 'در انتظار تایید',
      confirmed: 'تایید شده',
      preparing: 'در حال آماده‌سازی',
      delivering: 'در حال ارسال',
      delivered: 'تحویل شده',
      canceled: 'لغو شده',
    };
    return texts[status] || status;
  };
  
  const steps = ['pending', 'confirmed', 'preparing', 'delivering', 'delivered'];
  
  if (loading) {
    return (
      <div className="container-custom py-8">
        <div className="card h-96 animate-pulse bg-gray-200 dark:bg-gray-700" />
      </div>
    );
  }
  
  if (!order) return null;
  
  return (
    <div className="container-custom py-8">
      {/* Back button */}
      <button
        onClick={() => navigate('/orders')}
        className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 mb-6"
      >
        <ArrowLeftIcon className="w-5 h-5 ml-2" />
        بازگشت به لیست سفارش‌ها
      </button>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Details */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 mb-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">سفارش {order.id}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getStatusColor(order.status)}`}>
                {getStatusText(order.status)}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-3">
                <BuildingStorefrontIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">رستوران</p>
                  <p className="font-medium">{order.restaurant_name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <ClockIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">تاریخ سفارش</p>
                  <p className="font-medium">
                    {new Date(order.created_at).toLocaleDateString('fa-IR')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">مبلغ کل</p>
                  <p className="font-medium text-primary-500">{order.final_price} تومان</p>
                </div>
              </div>
            </div>
            
            {/* Order Items */}
            <div>
              <h3 className="font-semibold mb-4">آیتم‌های سفارش</h3>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between py-2 border-b dark:border-gray-700 last:border-0">
                    <div>
                      <p className="font-medium">{item.food_name}</p>
                      <p className="text-sm text-gray-500">تعداد: {item.quantity}</p>
                    </div>
                    <p className="font-medium">{item.line_total} تومان</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
          
          {/* Cancel Button */}
          {order.status === 'pending' && (
            <button
              onClick={handleCancel}
              className="btn-secondary w-full flex items-center justify-center gap-2 text-red-500 hover:text-red-600"
            >
              <XCircleIcon className="w-5 h-5" />
              لغو سفارش
            </button>
          )}
        </div>
        
        {/* Order Tracking */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-6">پیگیری سفارش</h2>
            
            <div className="space-y-4">
              {steps.map((step, index) => {
                const stepIndex = steps.indexOf(order.status);
                const isActive = stepIndex >= index;
                const isCurrent = order.status === step;
                
                return (
                  <div key={step} className="flex items-start gap-3">
                    <div className="relative">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        isActive ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'
                      }`}>
                        {isActive && <CheckCircleIcon className="w-4 h-4 text-white" />}
                      </div>
                      {index < steps.length - 1 && (
                        <div className={`absolute top-6 left-3 w-0.5 h-12 -translate-x-1/2 ${
                          stepIndex > index 
                            ? 'bg-primary-500' 
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`} />
                      )}
                    </div>
                    
                    <div className="flex-1 pb-8">
                      <p className={`font-medium ${
                        isCurrent ? 'text-primary-500' : ''
                      }`}>
                        {getStatusText(step)}
                      </p>
                      {isCurrent && (
                        <p className="text-sm text-gray-500 mt-1">
                          {step === 'pending' && 'در انتظار تایید رستوران'}
                          {step === 'confirmed' && 'سفارش شما تایید شد'}
                          {step === 'preparing' && 'در حال آماده‌سازی غذا'}
                          {step === 'delivering' && 'سفارش به پیک تحویل شد'}
                          {step === 'delivered' && 'سفارش تحویل داده شد'}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;