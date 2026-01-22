import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/stores/useAppStore';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { token, doctor } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('ProtectedRoute checking...');
    console.log('Token from store:', token);
    console.log('Token from localStorage:', localStorage.getItem('token'));
    console.log('Doctor from store:', doctor);
    
    // Simple check
    if (!token) {
      console.log('No token found, redirecting to login');
      navigate('/login', { replace: true });
    } else {
      console.log('Token found, allowing access');
    }
    
    setLoading(false);
  }, [token, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // ✅ Agar token hai to render karo
  return token ? <>{children}</> : null;
}