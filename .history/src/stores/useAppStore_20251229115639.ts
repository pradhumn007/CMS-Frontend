import { create } from 'zustand';

interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  clinicName: string;
  specialization: string;
  consultationFee?: number;
  role?: string;
}

interface AppStore {
  doctor: Doctor | null;
  token: string | null;
  setDoctor: (doctor: Doctor | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

// ✅ Safely get from localStorage
const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.error('Error getting token from localStorage:', error);
    return null;
  }
};

const getStoredDoctor = (): Doctor | null => {
  try {
    const doctorStr = localStorage.getItem('doctor');
    if (!doctorStr) return null;
    
    // ✅ Parse and validate
    const doctor = JSON.parse(doctorStr);
    if (doctor && typeof doctor === 'object') {
      return doctor;
    }
    return null;
  } catch (error) {
    console.error('Error parsing doctor from localStorage:', error);
    return null;
  }
};

export const useAppStore = create<AppStore>((set) => ({
  doctor: getStoredDoctor(),
  token: getStoredToken(),
  
  setDoctor: (doctor: Doctor | null) => {
    set({ doctor });
    try {
      if (doctor) {
        // ✅ Correct JSON format mein save karo
        localStorage.setItem('doctor', JSON.stringify(doctor));
      } else {
        localStorage.removeItem('doctor');
      }
    } catch (error) {
      console.error('Error saving doctor to localStorage:', error);
    }
  },
  
  setToken: (token: string | null) => {
    set({ token });
    try {
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Error saving token to localStorage:', error);
    }
  },
  
  logout: () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('doctor');
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
    set({ doctor: null, token: null });
  },
}));