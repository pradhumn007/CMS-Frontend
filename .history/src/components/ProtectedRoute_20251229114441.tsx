import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/stores/useAppStore';
import { authService } from '@/services/api';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { token, setDoctor } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      // If no token in store, check localStorage
      if (!token) {
        const storedToken = localStorage.getItem('token');
        const storedDoctor = localStorage.getItem('doctor');
        
        if (storedToken && storedDoctor) {
          try {
            // Verify token with backend
            const doctorData = await authService.getCurrentDoctor();
            setDoctor(doctorData);
            setLoading(false);
            return;
          } catch (error) {
            // Token invalid, clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('doctor');
          }
        }
        
        navigate('/login');
      } else {
        setLoading(false);
      }
    };

    checkAuth();
  }, [token, navigate, setDoctor]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!token) {
    return null;
  }

  return <>{children}</>;
}