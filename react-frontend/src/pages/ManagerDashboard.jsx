import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BuildingStorefrontIcon,
  ClipboardDocumentListIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import useAuthStore from '../store/authStore';
import { categories, foods, restaurantManager, restaurants } from '../services/api';

const ORDER_STATUSES = [
  { value: 'pending', label: 'در انتظار تایید' },
  { value: 'confirmed', label: 'تایید شده' },
  { value: 'preparing', label: 'در حال آماده سازی' },
  { value: 'delivering', label: 'در حال ارسال' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'canceled', label: 'لغو شده' },
];

const emptyFoodForm = {
  name: '',
  description: '',
  category: '',
  price: '',
  discount_percent: 0,
  is_special: false,
  is_available: true,
  image: null,
};

const ManagerDashboard = () => {
  const { user, isAuthenticated } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [restaurantsOwned, setRestaurantsOwned] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [foodItems, setFoodItems] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [foodForm, setFoodForm] = useState(emptyFoodForm);

  const selectedRestaurant = useMemo(
    () => restaurantsOwned.find((item) => String(item.id) === String(selectedRestaurantId)),
    [restaurantsOwned, selectedRestaurantId]
  );

  useEffect(() => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedRestaurantId) {
      fetchFoodsForRestaurant(selectedRestaurantId);
    } else {
      setFoodItems([]);
    }
  }, [selectedRestaurantId]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [restaurantsRes, categoriesRes, ordersRes] = await Promise.all([
        restaurants.getAll(),
        categories.getAll(),
        restaurantManager.getOrders(),
      ]);

      const owned = restaurantsRes.data.filter(
        (item) => item.owner_username === user?.username
      );

      setRestaurantsOwned(owned);
      setCategoryList(categoriesRes.data);
      setOrders(ordersRes.data || []);

      if (owned.length > 0) {
        setSelectedRestaurantId(String(owned[0].id));
      }
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFoodsForRestaurant = async (restaurantId) => {
    try {
      const foodsRes = await foods.getAll(restaurantId);
      setFoodItems(foodsRes.data || []);
    } catch (error) {
      console.error('Food fetch error:', error);
    }
  };

  const resetFoodForm = () => {
    setEditingFoodId(null);
    setFoodForm(emptyFoodForm);
  };

  const handleFoodChange = (field, value) => {
    setFoodForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleEditFood = (item) => {
    setEditingFoodId(item.id);
    setFoodForm({
      name: item.name || '',
      description: item.description || '',
      category: item.category ? String(item.category) : '',
      price: item.price || '',
      discount_percent: item.discount_percent || 0,
      is_special: Boolean(item.is_special),
      is_available: Boolean(item.is_available),
      image: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildFoodFormData = () => {
    const payload = new FormData();
    payload.append('restaurant', selectedRestaurantId);
    payload.append('name', foodForm.name);
    payload.append('description', foodForm.description || '');
    payload.append('price', foodForm.price);
    payload.append('discount_percent', String(foodForm.discount_percent || 0));
    payload.append('is_special', String(foodForm.is_special));
    payload.append('is_available', String(foodForm.is_available));
    if (foodForm.category) {
      payload.append('category', foodForm.category);
    }
    if (foodForm.image) {
      payload.append('image', foodForm.image);
    }
    return payload;
  };

  const handleFoodSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRestaurantId) return;

    setSaving(true);
    try {
      const payload = buildFoodFormData();
      if (editingFoodId) {
        await foods.update(editingFoodId, payload);
      } else {
        await foods.create(payload);
      }
      await fetchFoodsForRestaurant(selectedRestaurantId);
      resetFoodForm();
    } catch (error) {
      console.error('Food save error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFood = async (foodId) => {
    if (!window.confirm('این غذا حذف شود؟')) return;
    try {
      await foods.remove(foodId);
      await fetchFoodsForRestaurant(selectedRestaurantId);
      if (editingFoodId === foodId) {
        resetFoodForm();
      }
    } catch (error) {
      console.error('Food delete error:', error);
    }
  };

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      await restaurantManager.changeOrderStatus(orderId, status);
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status } : order))
      );
    } catch (error) {
      console.error('Status update error:', error);
    }
  };

  const restaurantOrders = useMemo(() => {
    if (!selectedRestaurantId) return [];
    return orders.filter((item) => String(item.restaurant) === String(selectedRestaurantId));
  }, [orders, selectedRestaurantId]);

  if (!isAuthenticated()) {
    return (
      <div className="container-custom py-10">
        <div className="card p-8 text-center">
          <h1 className="text-2xl font-bold mb-3">پنل رستوران</h1>
          <p className="text-[var(--text-muted)] mb-6">
            برای دسترسی به مدیریت رستوران ابتدا وارد حساب کاربری شوید.
          </p>
          <Link to="/login" className="btn-primary">
            ورود به حساب
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container-custom py-10">
        <div className="card h-48 animate-pulse" />
      </div>
    );
  }

  if (restaurantsOwned.length === 0) {
    return (
      <div className="container-custom py-10">
        <div className="card p-8 text-center">
          <BuildingStorefrontIcon className="w-12 h-12 mx-auto mb-4 text-primary-500" />
          <h1 className="text-2xl font-bold mb-3">رستورانی برای مدیریت پیدا نشد</h1>
          <p className="text-[var(--text-muted)] mb-2">
            حساب فعلی مالک هیچ رستورانی نیست.
          </p>
          <p className="text-sm text-[var(--text-muted)]">
            از پنل ادمین یک رستوران با `owner` همین کاربر بساز تا این پنل فعال شود.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8 space-y-8">
      <section className="card p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold mb-1">پنل مدیریت رستوران</h1>
            <p className="text-[var(--text-muted)]">
              منو، سفارش ها و وضعیت تحویل را یکجا مدیریت کن.
            </p>
          </div>
          <div className="w-full lg:w-96">
            <label className="text-sm text-[var(--text-muted)] block mb-2">
              انتخاب رستوران
            </label>
            <select
              className="input"
              value={selectedRestaurantId}
              onChange={(e) => {
                setSelectedRestaurantId(e.target.value);
                resetFoodForm();
              }}
            >
              {restaurantsOwned.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5">
          <p className="text-sm text-[var(--text-muted)] mb-2">آیتم های منو</p>
          <p className="text-3xl font-extrabold">{foodItems.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-[var(--text-muted)] mb-2">سفارش ها</p>
          <p className="text-3xl font-extrabold">{restaurantOrders.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-[var(--text-muted)] mb-2">هزینه ارسال</p>
          <p className="text-3xl font-extrabold">{selectedRestaurant?.delivery_fee || 0} ت</p>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 card p-6 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <PencilSquareIcon className="w-5 h-5 text-primary-500" />
            <h2 className="text-xl font-bold">
              {editingFoodId ? 'ویرایش غذا' : 'افزودن غذای جدید'}
            </h2>
          </div>

          <form onSubmit={handleFoodSubmit} className="space-y-4">
            <input
              className="input"
              placeholder="نام غذا"
              value={foodForm.name}
              onChange={(e) => handleFoodChange('name', e.target.value)}
              required
            />

            <textarea
              className="input min-h-24"
              placeholder="توضیحات"
              value={foodForm.description}
              onChange={(e) => handleFoodChange('description', e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="قیمت"
                value={foodForm.price}
                onChange={(e) => handleFoodChange('price', e.target.value)}
                required
              />
              <input
                className="input"
                type="number"
                min="0"
                max="90"
                placeholder="درصد تخفیف"
                value={foodForm.discount_percent}
                onChange={(e) => handleFoodChange('discount_percent', Number(e.target.value))}
              />
            </div>

            <select
              className="input"
              value={foodForm.category}
              onChange={(e) => handleFoodChange('category', e.target.value)}
            >
              <option value="">بدون دسته بندی</option>
              {categoryList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label className="input flex items-center gap-3 cursor-pointer">
              <PhotoIcon className="w-5 h-5 text-[var(--text-muted)]" />
              <span className="text-sm text-[var(--text-muted)] truncate">
                {foodForm.image?.name || 'انتخاب عکس غذا'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFoodChange('image', e.target.files?.[0] || null)}
              />
            </label>

            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={foodForm.is_special}
                  onChange={(e) => handleFoodChange('is_special', e.target.checked)}
                />
                غذای ویژه
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={foodForm.is_available}
                  onChange={(e) => handleFoodChange('is_available', e.target.checked)}
                />
                موجود
              </label>
            </div>

            <div className="flex gap-2">
              <button className="btn-primary flex-1" disabled={saving} type="submit">
                {saving ? 'در حال ذخیره...' : editingFoodId ? 'ذخیره تغییرات' : 'افزودن غذا'}
              </button>
              {editingFoodId && (
                <button className="btn-secondary" type="button" onClick={resetFoodForm}>
                  انصراف
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="xl:col-span-3 card p-6">
          <div className="flex items-center gap-2 mb-5">
            <ClipboardDocumentListIcon className="w-5 h-5 text-primary-500" />
            <h2 className="text-xl font-bold">مدیریت منو</h2>
          </div>

          <div className="space-y-3 max-h-[34rem] overflow-auto pr-1">
            {foodItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-black/5 dark:border-white/10 rounded-2xl p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[var(--surface-muted)] flex items-center justify-center">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <PhotoIcon className="w-6 h-6 text-[var(--text-muted)]" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="text-sm text-[var(--text-muted)]">
                        {item.category_name || 'بدون دسته'} • {item.price} تومان
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="btn-secondary px-3 py-2"
                      onClick={() => handleEditFood(item)}
                      type="button"
                    >
                      <PencilSquareIcon className="w-4 h-4" />
                    </button>
                    <button
                      className="btn-secondary px-3 py-2 text-red-500"
                      onClick={() => handleDeleteFood(item.id)}
                      type="button"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {foodItems.length === 0 && (
              <div className="text-center py-10 text-[var(--text-muted)]">
                <PlusIcon className="w-7 h-7 mx-auto mb-2" />
                هنوز آیتمی برای این رستوران ثبت نشده است.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-bold mb-4">سفارش های رستوران</h2>
        <div className="space-y-3">
          {restaurantOrders.map((order) => (
            <div
              key={order.id}
              className="border border-black/5 dark:border-white/10 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
            >
              <div>
                <p className="font-bold">سفارش #{order.id}</p>
                <p className="text-sm text-[var(--text-muted)]">
                  مبلغ نهایی: {order.final_price} تومان • {new Date(order.created_at).toLocaleString('fa-IR')}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  className="input py-2"
                  value={order.status}
                  onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}

          {restaurantOrders.length === 0 && (
            <p className="text-[var(--text-muted)] text-center py-6">
              هنوز سفارشی برای این رستوران ثبت نشده است.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default ManagerDashboard;
