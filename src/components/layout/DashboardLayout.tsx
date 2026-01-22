import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  UserPlus,
  ListOrdered,
  FileText,
  BarChart3,
  Settings,
  User,
  Menu,
  X,
  Moon,
  Sun,
  Bell,
  Search,
  LogOut,
  Bone,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';

const SIDEBAR_WIDTH = 280;
const HEADER_HEIGHT = 64;

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: UserPlus, label: 'Register Patient', path: '/dashboard/register-patient' },
  { icon: ListOrdered, label: 'My Queue', path: '/dashboard/queue' },
  { icon: FileText, label: 'My Prescriptions', path: '/dashboard/prescriptions' },
  { icon: FileText, label: 'Medicine Management', path: '/dashboard/medicine-management' },
  { icon: BarChart3, label: 'Reports', path: '/dashboard/reports' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    doctor,
    isDarkMode,
    toggleDarkMode,
    sidebarOpen,
    setSidebarOpen,
    queue,
  } = useAppStore();

  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  /* =======================
     Screen size detect
  ======================== */
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNavClick = (path: string) => {
    navigate(path);
    if (isMobile) setSidebarOpen(false);
  };

  const handleLogout = () => {
    useAppStore.getState().setDoctor(null);
    navigate('/login');
  };

  return (
    <div className="h-screen bg-background overflow-hidden">
      {/* ================= Mobile Overlay ================= */}
      <AnimatePresence>
        {sidebarOpen && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ================= Sidebar ================= */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen bg-card shadow-neu-lg',
          'flex flex-col transition-transform duration-300',
          !sidebarOpen && isMobile && '-translate-x-full',
          'lg:translate-x-0'
        )}
        style={{ width: SIDEBAR_WIDTH }}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Bone className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold">OrthoClinic</h1>
              <p className="text-xs text-muted-foreground">Orthopedic Portal</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                onClick={() => handleNavClick(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition',
                  isActive
                    ? 'gradient-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary'
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>

                {item.path === '/dashboard/queue' && queue.length > 0 && (
                  <span className="ml-auto text-xs font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                    {queue.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Doctor */}
        <div className="p-4 border-t border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-success flex items-center justify-center">
              <User className="w-5 h-5 text-success-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-medium truncate">{doctor?.name || 'Dr. Guest'}</p>
              <p className="text-xs text-muted-foreground truncate">
                {doctor?.specialization || 'Orthopedic'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= Header ================= */}
      <header
        className="fixed top-0 z-30 bg-card/80 backdrop-blur-xl border-b border-border flex items-center px-4 lg:px-6"
        style={{
          height: HEADER_HEIGHT,
          left: isMobile ? 0 : SIDEBAR_WIDTH,
          right: 0,
        }}
      >
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden mr-2"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X /> : <Menu />}
        </Button>

        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-secondary border-0"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Bell />
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
            {isDarkMode ? <Sun /> : <Moon />}
          </Button>

          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut />
          </Button>
        </div>
      </header>

      {/* ================= Main Content ================= */}
      <main
        className="fixed overflow-y-auto"
        style={{
          top: HEADER_HEIGHT,
          left: isMobile ? 0 : SIDEBAR_WIDTH,
          right: 0,
          bottom: 0,
        }}
      >
        <div className="p-4 lg:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  );
}