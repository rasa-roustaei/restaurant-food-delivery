import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BuildingStorefrontIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

const RestaurantCard = ({ restaurant }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/restaurant/${restaurant.id}`}>
        <div className="card p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <BuildingStorefrontIcon className="w-6 h-6 text-primary-500" />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {new Date(restaurant.created_at).toLocaleDateString('fa-IR')}
            </span>
          </div>
          
          <h3 className="text-xl font-semibold mb-2">{restaurant.name}</h3>
          
          {restaurant.description && (
            <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {restaurant.description}
            </p>
          )}
          
          <div className="mt-auto flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <CurrencyDollarIcon className="w-4 h-4 ml-1" />
              <span>هزینه ارسال: {restaurant.delivery_fee} تومان</span>
            </div>
            
            <span className="text-primary-500 text-sm font-medium">
              مشاهده منو ←
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default RestaurantCard;