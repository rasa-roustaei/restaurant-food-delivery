import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { restaurants } from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

const Home = () => {
  const [featuredRestaurants, setFeaturedRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await restaurants.getAll();
        setFeaturedRestaurants(response.data.slice(0, 6));
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchRestaurants();
  }, []);
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 text-white py-20">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-5xl font-bold mb-6">
              سفارش آنلاین غذا از بهترین رستوران‌ها
            </h1>
            <p className="text-xl mb-8 opacity-90">
              هر غذایی که می‌خوای، با چند کلیک ساده
            </p>
            <Link
              to="/restaurants"
              className="inline-flex items-center bg-white text-primary-600 px-8 py-3 rounded-full font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <span>مشاهده رستوران‌ها</span>
              <ChevronLeftIcon className="w-5 h-5 mr-2" />
            </Link>
          </motion.div>
        </div>
      </section>
      
      {/* Features */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-12">
            چرا فودلی؟
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'سفارش آسان',
                description: 'با چند کلیک ساده سفارش خود را ثبت کنید',
                icon: '🚀',
              },
              {
                title: 'پیگیری لحظه‌ای',
                description: 'وضعیت سفارش خود را لحظه به لحظه ببینید',
                icon: '📱',
              },
              {
                title: 'پرداخت امن',
                description: 'پرداخت آنلاین با درگاه‌های معتبر',
                icon: '💳',
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6 text-center"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Featured Restaurants */}
      <section className="py-16">
        <div className="container-custom">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">رستوران‌های فعال</h2>
            <Link
              to="/restaurants"
              className="text-primary-500 hover:text-primary-600 font-medium flex items-center"
            >
              مشاهده همه
              <ChevronLeftIcon className="w-5 h-5 mr-1" />
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="card h-48 animate-pulse bg-gray-200 dark:bg-gray-700" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;