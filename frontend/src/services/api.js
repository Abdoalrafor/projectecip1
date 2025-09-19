
import axios from 'axios';

// أولاً، الحصول على توكن CSRF من الخادم
const getCsrfToken = async () => {
  try {
    await axios.get('http://localhost:8000/sanctum/csrf-cookie', {
      withCredentials: true
    });
  } catch (error) {
    console.error('Error getting CSRF token:', error);
  }
};

// إنشاء instance مخصص للاتصال بـ Laravel
const api = axios.create({
  baseURL: 'http://localhost:8000',
  withCredentials: true, // مهم لإرسال الكوكيز
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  }
});

// طلب الحصول على توكن CSRF قبل كل طلب POST
api.interceptors.request.use(async (config) => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method.toLowerCase())) {
    await getCsrfToken();
  }
  
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;