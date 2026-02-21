import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ClockIcon, CurrencyDollarIcon, BuildingStorefrontIcon } from '@heroicons/react/24/outline';
import { orders } from '../services/api';

const Orders = () => {
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchOrders();
  }, []);
  
  const fetchOrders = async () => {
    try {
      const response = await orders.getAll();
      setUserOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20',
      confirmed: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20',
      preparing: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20',
      delivering: 'bg-orange-100 text-orange-600 dark:bg-orange-900/20',
      delivered: 'bg-green-100 text-green-600 dark:bg-green-900/20',
      canceled: 'bg-red-100 text-red-600 dark:bg-red-900/20',
    };
    return colors[status] || 'bg-gray-100 text-gray-600 dark:bg-gray-700';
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
  
  if (loading) {
    return (
      <div className="container-custom py-8">
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card h-24 animate-pulse bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-bold mb-8">سفارش‌های من</h1>
      
      {userOrders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">شما هنوز سفارشی ثبت نکرده‌اید</p>
          <Link to="/restaurants" className="btn-primary">
            مشاهده رستوران‌ها
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {userOrders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Link to={`/order/${order.id}`}>
                <div className="card p-6 hover:shadow-lg transition-shadow">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Left side */}
                    <div className="flex items-center gap-6">
                      <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-full">
                        <BuildingStorefrontIcon className="w-6 h-6 text-primary-500" />
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-lg mb-1">
                          سفارش {order.id}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {order.restaurant_name}
                        </p>
                      </div>
                    </div>
                    
                    {/* Right side */}
                    <div className="flex items-center gap-6">
                      <div className="text-left">
                        <div className="flex items-center gap-2 mb-1">
                          <CurrencyDollarIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-bold text-primary-500">
                            {order.final_price} تومان
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <ClockIcon className="w-4 h-4" />
                          <span>
                            {new Date(order.created_at).toLocaleDateString('fa-IR')}
                          </span>
                        </div>
                      </div>
                      
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;