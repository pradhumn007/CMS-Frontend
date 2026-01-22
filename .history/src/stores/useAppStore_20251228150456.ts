import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  address: string;
  chiefComplaint: string;
  medicalHistory: string[];
  allergies: string[];
  height?: number;
  weight?: number;
  bmi?: number;
  createdAt: Date;
  status: 'waiting' | 'in-consultation' | 'completed';
  queueNumber: number;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  diagnosis: string[];
  symptoms: string;
  vitals: {
    bp?: string;
    pulse?: number;
    temp?: number;
  };
  investigations: string[];
  medicines: Medicine[];
  followUpDate?: Date;
  instructions: string;
  fees?: number;
  createdAt: Date;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  clinicName: string;
  specialization: string;
}

interface AppState {
  doctor: Doctor | null;
  patients: Patient[];
  prescriptions: Prescription[];
  queue: Patient[];
  isDarkMode: boolean;
  sidebarOpen: boolean;
  
  // Actions
  setDoctor: (doctor: Doctor | null) => void;
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'queueNumber'>) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  removePatient: (id: string) => void;
  addToQueue: (patientId: string) => void;
  removeFromQueue: (patientId: string) => void;
  updateQueueOrder: (patients: Patient[]) => void;
  addPrescription: (prescription: Omit<Prescription, 'id' | 'createdAt'>) => void;
  updatePrescription: (id: string, updates: Partial<Prescription>) => void;
  toggleDarkMode: () => void;
  setSidebarOpen: (open: boolean) => void;
  getPatientById: (id: string) => Patient | undefined;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      doctor: null,
      patients: [],
      prescriptions: [],
      queue: [],
      isDarkMode: false,
      sidebarOpen: true,

      setDoctor: (doctor) => set({ doctor }),
      
      addPatient: (patientData) => {
        const patient: Patient = {
          ...patientData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
          queueNumber: get().patients.length + 1,
        };
        set((state) => ({
          patients: [...state.patients, patient],
          queue: [...state.queue, patient],
        }));
      },

      updatePatient: (id, updates) => set((state) => ({
        patients: state.patients.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
        queue: state.queue.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      })),

      removePatient: (id) => set((state) => ({
        patients: state.patients.filter((p) => p.id !== id),
        queue: state.queue.filter((p) => p.id !== id),
      })),

      addToQueue: (patientId) => {
        const patient = get().patients.find((p) => p.id === patientId);
        if (patient && !get().queue.find((p) => p.id === patientId)) {
          set((state) => ({
            queue: [...state.queue, { ...patient, status: 'waiting' }],
          }));
        }
      },

      removeFromQueue: (patientId) => set((state) => ({
        queue: state.queue.filter((p) => p.id !== patientId),
      })),

      updateQueueOrder: (patients) => set({ queue: patients }),

      addPrescription: (prescriptionData) => {
        const prescription: Prescription = {
          ...prescriptionData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        };
        set((state) => ({
          prescriptions: [...state.prescriptions, prescription],
        }));
      },

      updatePrescription: (id, updates) =>
        set((state) => ({
          prescriptions: state.prescriptions.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      toggleDarkMode: () => set((state) => {
        const newMode = !state.isDarkMode;
        if (newMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        return { isDarkMode: newMode };
      }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      getPatientById: (id) => get().patients.find((p) => p.id === id),
    }),
    {
      name: 'doctor-dashboard-storage',
    }
  )
);
