import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { auth } from '../services/api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      
      login: async (username, password) => {
        set({ isLoading: true });
        try {
          const response = await auth.login(username, password);
          const token = response.data.token;
          
          set({ 
            token, 
            user: { username },
            isLoading: false 
          });
          
          localStorage.setItem('token', token);
          toast.success('با موفقیت وارد شدید');
          return true;
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.non_field_errors?.[0] || 'خطا در ورود';
          toast.error(message);
          return false;
        }
      },
      
      register: async (userData) => {
        set({ isLoading: true });
        try {
          // Backend expects password2 field
          const response = await auth.register({
            username: userData.username,
            password: userData.password,
            password2: userData.password,  // Required by serializer
            email: userData.email,
            first_name: userData.first_name || '',
            last_name: userData.last_name || ''
          });
          
          const { token, user } = response.data;
          
          set({ 
            token, 
            user,
            isLoading: false 
          });
          
          localStorage.setItem('token', token);
          toast.success('ثبت‌نام با موفقیت انجام شد');
          return true;
        } catch (error) {
          set({ isLoading: false });
          
          // Better error handling to show what's wrong
          console.error('Registration error details:', error.response?.data);
          
          let errorMessage = 'خطا در ثبت‌نام';
          
          if (error.response?.data) {
            // Handle different error formats from DRF
            const data = error.response.data;
            if (typeof data === 'string') {
              errorMessage = data;
            } else if (data.detail) {
              errorMessage = data.detail;
            } else {
              // Combine all field errors
              const errors = [];
              Object.keys(data).forEach(key => {
                if (Array.isArray(data[key])) {
                  errors.push(`${key}: ${data[key].join(', ')}`);
                } else if (typeof data[key] === 'string') {
                  errors.push(data[key]);
                }
              });
              if (errors.length > 0) {
                errorMessage = errors.join(' • ');
              }
            }
          }
          
          toast.error(errorMessage);
          return false;
        }
      },
      
      logout: async () => {
        try {
          await auth.logout();
        } catch (error) {
          console.error('Logout error:', error);
        }
        
        localStorage.removeItem('token');
        set({ user: null, token: null });
        toast.success('از حساب خود خارج شدید');
      },
      
      isAuthenticated: () => !!get().token,
    }),
    {
      name: 'auth-storage',
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          return str ? JSON.parse(str) : null;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => {
          localStorage.removeItem(name);
        },
      },
    }
  )
);

export default useAuthStore;