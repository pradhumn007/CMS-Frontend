import { create } from 'zustand';

interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  clinicName: string;
  specialization: string;
  // Add other fields as per your backend
}

interface AppStore {
  doctor: Doctor | null;
  token: string | null;
  setDoctor: (doctor: Doctor | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  doctor: null,
  token: localStorage.getItem('token'),
  
  setDoctor: (doctor) => {
    set({ doctor });
    if (doctor) {
      localStorage.setItem('doctor', JSON.stringify(doctor));
    } else {
      localStorage.removeItem('doctor');
    }
  },
  
  setToken: (token) => {
    set({ token });
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('doctor');
    set({ doctor: null, token: null });
  },
}));