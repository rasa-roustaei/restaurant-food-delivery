import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShoppingCartIcon, 
  UserIcon,
  ClipboardDocumentListIcon,
  SunIcon,
  MoonIcon,
  HomeIcon,
  BuildingStorefrontIcon 
} from '@heroicons/react/24/outline';
import useAuthStore from '../../store/authStore';
import useCartStore from '../../store/cartStore';
import useThemeStore from '../../store/themeStore';

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const { theme, toggleTheme } = useThemeStore();
  
  const cartCount = getItemCount();

  const navButtonClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold ${
      isActive
        ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/40'
        : 'text-[var(--text-main)] hover:bg-[var(--surface-muted)]'
    }`;
  
  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-[var(--surface)]/80 border-b border-black/5 dark:border-white/10">
      <div className="container-custom">
        <div className="flex h-20 justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-primary-500 text-white flex items-center justify-center font-bold shadow-md shadow-primary-500/40">
              ف
            </span>
            <span className="text-2xl font-extrabold text-[var(--text-main)]">فودلی</span>
          </Link>
          
          {/* Navigation Links */}
          <div className="flex items-center gap-2 sm:gap-3">
            <NavLink to="/" className={navButtonClass}>
              <HomeIcon className="w-5 h-5" />
              <span className="hidden sm:inline">خانه</span>
            </NavLink>
            
            <NavLink to="/restaurants" className={navButtonClass}>
              <BuildingStorefrontIcon className="w-5 h-5" />
              <span className="hidden sm:inline">رستوران‌ها</span>
            </NavLink>
            
            {/* Cart */}
            <NavLink
              to="/cart" 
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/40'
                    : 'text-[var(--text-main)] hover:bg-[var(--surface-muted)]'
                }`
              }
            >
              <ShoppingCartIcon className="w-5 h-5" />
              <span className="hidden sm:inline">سبد خرید</span>
              {cartCount > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-black text-white text-[11px] w-5 h-5 rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </NavLink>
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 text-[var(--text-main)] hover:bg-[var(--surface-muted)] rounded-xl border border-black/5 dark:border-white/10"
            >
              {theme === 'light' ? 
                <MoonIcon className="w-5 h-5" /> : 
                <SunIcon className="w-5 h-5" />
              }
            </button>
            
            {/* Auth Links */}
            {isAuthenticated() ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/manager"
                  className="p-2.5 text-[var(--text-main)] hover:bg-[var(--surface-muted)] rounded-xl border border-black/5 dark:border-white/10"
                  title="پنل مدیریت رستوران"
                >
                  <ClipboardDocumentListIcon className="w-5 h-5" />
                </Link>
                <Link
                  to="/orders"
                  className="p-2.5 text-[var(--text-main)] hover:bg-[var(--surface-muted)] rounded-xl border border-black/5 dark:border-white/10"
                >
                  <UserIcon className="w-5 h-5" />
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="btn-secondary text-sm"
                >
                  خروج
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm">
                  ورود
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  ثبت‌نام
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
