import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import useAuthStore from '../store/authStore';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  
  const [error, setError] = useState('');
  
  const redirect = new URLSearchParams(location.search).get('redirect') || '/';
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const success = await login(formData.username, formData.password);
    if (success) {
      navigate(redirect);
    } else {
      setError('نام کاربری یا رمز عبور اشتباه است');
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="card p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">ورود به حساب</h1>
            <p className="text-gray-600 dark:text-gray-400">
              برای سفارش غذا وارد شوید
            </p>
          </div>
          
          {/* Error */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-500 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                نام کاربری
              </label>
              <div className="relative">
                <EnvelopeIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="input pr-10"
                  placeholder="نام کاربری خود را وارد کنید"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                رمز عبور
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input pr-10"
                  placeholder="رمز عبور خود را وارد کنید"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-lg"
            >
              {isLoading ? 'در حال ورود...' : 'ورود'}
            </button>
          </form>
          
          {/* Links */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-gray-600 dark:text-gray-400">
              حساب کاربری ندارید؟{' '}
              <Link to="/register" className="text-primary-500 hover:text-primary-600 font-medium">
                ثبت‌نام کنید
              </Link>
            </p>
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 block">
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;