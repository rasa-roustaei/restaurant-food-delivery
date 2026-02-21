import React from 'react';
import { motion } from 'framer-motion';
import { PhotoIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import useCartStore from '../store/cartStore';

const FoodCard = ({ food }) => {
  const addItem = useCartStore((state) => state.addItem);
  
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="card p-6"
    >
      <div className="w-full h-44 rounded-2xl overflow-hidden bg-[var(--surface-muted)] mb-4 flex items-center justify-center">
        {food.image_url ? (
          <img src={food.image_url} alt={food.name} className="w-full h-full object-cover" />
        ) : (
          <PhotoIcon className="w-8 h-8 text-[var(--text-muted)]" />
        )}
      </div>

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">{food.name}</h3>
          {food.category_name && (
            <span className="text-sm text-primary-600 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded-lg">
              {food.category_name}
            </span>
          )}
        </div>
        {food.is_special && (
          <span className="bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-sm px-2 py-1 rounded">
            ویژه ✨
          </span>
        )}
      </div>
      
      {food.description && (
        <p className="text-[var(--text-muted)] text-sm mb-4 line-clamp-2">
          {food.description}
        </p>
      )}
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {food.discount_percent > 0 ? (
            <>
              <span className="text-lg font-bold text-primary-500">
                {food.final_price} تومان
              </span>
              <span className="text-sm text-gray-400 line-through">
                {food.price} تومان
              </span>
              <span className="bg-red-100 dark:bg-red-900/20 text-red-500 text-xs px-2 py-1 rounded">
                {food.discount_percent}%-
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-primary-500">
              {food.price} تومان
            </span>
          )}
        </div>
        
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => addItem(food)}
          disabled={!food.is_available}
          className="btn-primary p-2 disabled:opacity-50"
        >
          <ShoppingCartIcon className="w-5 h-5" />
        </motion.button>
      </div>
      
      {!food.is_available && (
        <p className="text-sm text-red-500 mt-2">ناموجود</p>
      )}
    </motion.div>
  );
};

export default FoodCard;
