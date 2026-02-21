import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { restaurants, foods } from '../services/api';
import FoodCard from '../components/FoodCard';
import {
  BuildingStorefrontIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  SparklesIcon,
  Squares2X2Icon,
  TruckIcon,
} from '@heroicons/react/24/outline';

const RestaurantDetail = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [onlySpecial, setOnlySpecial] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [restaurantRes, foodsRes] = await Promise.all([
        restaurants.getAll(),
        foods.getAll(id),
      ]);

      const found = restaurantRes.data.find((item) => item.id === parseInt(id, 10));
      setRestaurant(found || null);
      setMenu(foodsRes.data || []);
    } catch (error) {
      console.error('Restaurant detail error:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const unique = [...new Set(menu.map((item) => item.category_name).filter(Boolean))];
    return unique;
  }, [menu]);

  const filteredMenu = useMemo(() => {
    return menu.filter((food) => {
      const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'all' || food.category_name === activeCategory;
      const matchesSpecial = !onlySpecial || food.is_special;
      return matchesSearch && matchesCategory && matchesSpecial;
    });
  }, [menu, search, activeCategory, onlySpecial]);

  const availableCount = menu.filter((item) => item.is_available).length;
  const specialCount = menu.filter((item) => item.is_special).length;

  if (loading) {
    return (
      <div className="container-custom py-8">
        <div className="card h-64 animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="card h-72 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container-custom py-10">
        <div className="card p-8 text-center">رستوران موردنظر پیدا نشد.</div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8 space-y-8">
      <section className="card p-0 overflow-hidden">
        <div className="bg-gradient-to-l from-primary-500 to-primary-700 text-white p-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-5">
            <div>
              <h1 className="text-3xl lg:text-4xl font-extrabold mb-3">{restaurant.name}</h1>
              <p className="text-white/90 max-w-2xl leading-7">
                {restaurant.description || 'این رستوران آماده پذیرش سفارش آنلاین است.'}
              </p>
            </div>
            <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm w-fit">
              <BuildingStorefrontIcon className="w-10 h-10" />
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-muted)] p-4">
            <TruckIcon className="w-6 h-6 text-primary-500" />
            <div>
              <p className="text-sm text-[var(--text-muted)]">هزینه ارسال</p>
              <p className="font-bold">{restaurant.delivery_fee} تومان</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-muted)] p-4">
            <Squares2X2Icon className="w-6 h-6 text-primary-500" />
            <div>
              <p className="text-sm text-[var(--text-muted)]">تعداد آیتم منو</p>
              <p className="font-bold">{menu.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-muted)] p-4">
            <SparklesIcon className="w-6 h-6 text-primary-500" />
            <div>
              <p className="text-sm text-[var(--text-muted)]">غذاهای ویژه</p>
              <p className="font-bold">{specialCount}</p>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <MapPinIcon className="w-4 h-4" />
          <span>{restaurant.address || 'آدرس ثبت نشده'}</span>
        </div>
      </section>

      <section className="card p-6">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between mb-4">
          <h2 className="text-2xl font-bold">منوی غذا</h2>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <input
              type="text"
              placeholder="جستجوی غذا..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input w-full sm:w-64"
            />
            <button
              type="button"
              onClick={() => setOnlySpecial((prev) => !prev)}
              className={onlySpecial ? 'btn-primary' : 'btn-secondary'}
            >
              فقط ویژه ها
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-auto pb-2 mb-5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={activeCategory === 'all' ? 'btn-primary whitespace-nowrap' : 'btn-secondary whitespace-nowrap'}
          >
            همه ({menu.length})
          </button>
          {categories.map((category) => {
            const count = menu.filter((item) => item.category_name === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={activeCategory === category ? 'btn-primary whitespace-nowrap' : 'btn-secondary whitespace-nowrap'}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="text-sm text-[var(--text-muted)] mb-4">
          {filteredMenu.length} آیتم نمایش داده می شود • {availableCount} آیتم موجود
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMenu.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>

        {filteredMenu.length === 0 && (
          <div className="text-center py-12 text-[var(--text-muted)]">
            موردی با این فیلتر پیدا نشد.
          </div>
        )}
      </section>
    </div>
  );
};

export default RestaurantDetail;
