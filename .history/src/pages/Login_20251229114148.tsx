import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Stethoscope, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/stores/useAppStore';
import { authService } from '@/services/api'; // Import API service

export default function Login() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setDoctor, setToken } = useAppStore(); // setToken add karein
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({ email: '', password: '' });

    try {
      // API call karein
      const response = await authService.login(formData.email, formData.password);
      
      // Store token in localStorage
      localStorage.setItem('token', response.token);
      localStorage.setItem('doctor', JSON.stringify(response.doctor));
      
      // Update store
      setToken(response.token);
      setDoctor(response.doctor);
      
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in to MediDash',
      });
      
      // Dashboard pe redirect
      navigate('/dashboard');
      
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Error handling
      if (error.response) {
        const { status, data } = error.response;
        
        if (status === 400 || status === 401) {
          setErrors({
            email: 'Invalid credentials',
            password: 'Invalid credentials',
          });
          toast({
            title: 'Login failed',
            description: data.message || 'Invalid email or password',
            variant: 'destructive',
          });
        } else if (status === 404) {
          toast({
            title: 'Server not found',
            description: 'Please check your connection',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Error',
            description: 'Something went wrong. Please try again.',
            variant: 'destructive',
          });
        }
      } else if (error.request) {
        // Network error
        toast({
          title: 'Network Error',
          description: 'Please check your internet connection',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: error.message || 'Something went wrong',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    
    // Clear error when user starts typing
    if (errors[id as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [id]: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-neu-md">
              <Stethoscope className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">MediDash</h1>
              <p className="text-sm text-muted-foreground">Doctor Portal</p>
            </div>
          </div>

          <div className="space-y-2 mb-8">
            <h2 className="text-3xl font-bold text-foreground">Welcome back</h2>
            <p className="text-muted-foreground">Sign in to manage your practice</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="doctor@clinic.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`pl-12 h-12 bg-secondary border-0 shadow-neu-inset rounded-xl ${
                    errors.email ? 'border-red-500 border-2' : ''
                  }`}
                  required
                />
              </div>
              {errors.email && (
                <p className="text-sm text-red-500 mt-1">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`pl-12 pr-12 h-12 bg-secondary border-0 shadow-neu-inset rounded-xl ${
                    errors.password ? 'border-red-500 border-2' : ''
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              variant="hero"
              size="xl"
              className="w-full"
              disabled={isLoading || !formData.email || !formData.password}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right - Illustration */}
      <div className="hidden lg:flex flex-1 gradient-primary items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-40 h-40 rounded-full bg-primary-foreground" />
          <div className="absolute bottom-20 right-20 w-60 h-60 rounded-full bg-primary-foreground" />
          <div className="absolute top-1/2 left-1/3 w-32 h-32 rounded-full bg-primary-foreground" />
        </div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative z-10 text-center text-primary-foreground"
        >
          <div className="w-32 h-32 mx-auto mb-8 rounded-3xl bg-primary-foreground/20 backdrop-blur flex items-center justify-center shadow-neu-lg">
            <Stethoscope className="w-16 h-16" />
          </div>
          <h3 className="text-3xl font-bold mb-4">Streamline Your Practice</h3>
          <p className="text-lg opacity-90 max-w-md">
            Manage patients, prescriptions, and appointments all in one beautiful dashboard
          </p>
        </motion.div>
      </div>
    </div>
  );
}