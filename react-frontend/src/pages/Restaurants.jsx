import React, { useEffect, useState } from 'react';
import { restaurants } from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

const Restaurants = () => {
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('-created_at');
  
  useEffect(() => {
    fetchRestaurants();
  }, []);
  
  useEffect(() => {
    let filtered = [...allRestaurants];
    
    // Search filter
    if (search) {
      filtered = filtered.filter(r => 
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.description?.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Sort
    filtered.sort((a, b) => {
      if (sort === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sort === '-created_at') {
        return new Date(b.created_at) - new Date(a.created_at);
      }
      return 0;
    });
    
    setFiltered(filtered);
  }, [search, sort, allRestaurants]);
  
  const fetchRestaurants = async () => {
    try {
      const response = await restaurants.getAll();
      setAllRestaurants(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="container-custom py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">رستوران‌ها</h1>
        
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="جستجوی رستوران..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pr-10"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-gray-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input py-2"
            >
              <option value="-created_at">جدیدترین</option>
              <option value="name">نام</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card h-48 animate-pulse bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : (
        <>
          <p className="mb-4 text-gray-600 dark:text-gray-400">
            {filtered.length} رستوران یافت شد
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Restaurants;