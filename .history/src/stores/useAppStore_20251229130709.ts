// import { create } from 'zustand';

// interface Doctor {
//   id: string;
//   name: string;
//   email: string;
//   phone: string;
//   clinicName: string;
//   specialization: string;
//   consultationFee?: number;
//   role?: string;
// }

// interface Patient {
//   // Database fields
//   _id?: string;
//   id?: string;
//   uhid?: string;
//   name: string;
//   age: number;
//   sex?: 'Male' | 'Female' | 'Other';
//   gender?: 'male' | 'female' | 'other';
//   mobile?: string;
//   phone?: string;
//   address?: string;
//   chiefComplaint?: string;
//   medicalHistory?: string | string[];
//   allergies?: string | string[];
//   height?: string | number;
//   weight?: string | number;
//   bmi?: number;
//   doctorId?: string;
  
//   // Appointment fields
//   status?: 'waiting' | 'consulting' | 'completed';
//   appointmentId?: string;
//   queueNumber?: number;
//   visitType?: 'new' | 'followup';
//   date?: Date;
  
//   // Local UI fields
//   createdAt?: Date;
//   updatedAt?: Date;
// }

// interface AppStore {
//   doctor: Doctor | null;
//   token: string | null;
//   patients: Patient[];
//   prescriptions: any[];
//   queue: Patient[];
//   isDarkMode: boolean;
//   sidebarOpen: boolean;
  
//   // ✅ Add these missing methods
//   setDoctor: (doctor: Doctor | null) => void;
//   setToken: (token: string | null) => void;
//   setPatients: (patients: Patient[]) => void;
//   setQueue: (queue: Patient[]) => void;
//   addPatient: (patient: Patient) => void;
//   addToQueue: (patient: Patient) => void;
//   toggleDarkMode: () => void;
//   setSidebarOpen: (open: boolean) => void;
//   logout: () => void;
// }

// // ✅ Default values
// const defaultPatients: Patient[] = [];
// const defaultPrescriptions: any[] = [];
// const defaultQueue: Patient[] = [];

// const getStoredToken = (): string | null => {
//   try {
//     return localStorage.getItem('token');
//   } catch {
//     return null;
//   }
// };

// const getStoredDoctor = (): Doctor | null => {
//   try {
//     const doctorStr = localStorage.getItem('doctor');
//     return doctorStr ? JSON.parse(doctorStr) : null;
//   } catch {
//     return null;
//   }
// };

// export const useAppStore = create<AppStore>((set) => ({
//   doctor: getStoredDoctor(),
//   token: getStoredToken(),
//   patients: defaultPatients,
//   prescriptions: defaultPrescriptions,
//   queue: defaultQueue,
//   isDarkMode: false,
//   sidebarOpen: true,
  
//   setDoctor: (doctor) => {
//     set({ doctor });
//     if (doctor) {
//       localStorage.setItem('doctor', JSON.stringify(doctor));
//     } else {
//       localStorage.removeItem('doctor');
//     }
//   },
  
//   setToken: (token) => {
//     set({ token });
//     if (token) {
//       localStorage.setItem('token', token);
//     } else {
//       localStorage.removeItem('token');
//     }
//   },
  
//   setPatients: (patients) => set({ patients }),
  
//   setQueue: (queue) => set({ queue }),
  
//   // ✅ Add these missing methods
//   addPatient: (patient) => 
//     set((state) => ({ 
//       patients: [...state.patients, { ...patient, id: patient.id || Date.now().toString() }] 
//     })),
  
//   addToQueue: (patient) => 
//     set((state) => ({ 
//       queue: [...state.queue, { ...patient, id: patient.id || Date.now().toString() }] 
//     })),
  
//   toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  
//   setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
//   logout: () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('doctor');
//     set({ 
//       doctor: null, 
//       token: null,
//       patients: defaultPatients,
//       prescriptions: defaultPrescriptions,
//       queue: defaultQueue,
//       isDarkMode: false,
//       sidebarOpen: true
//     });
//   },
// }));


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

interface Patient {
  // Database fields
  _id?: string;
  id?: string;
  uhid?: string;
  name: string;
  age: number;
  sex?: 'Male' | 'Female' | 'Other';
  gender?: 'male' | 'female' | 'other';
  mobile?: string;
  phone?: string;
  address?: string;
  chiefComplaint?: string;
  medicalHistory?: string | string[];
  allergies?: string | string[];
  height?: string | number;
  weight?: string | number;
  bmi?: number;
  doctorId?: string;
  
  // Appointment fields
  status?: 'waiting' | 'consulting' | 'completed';
  appointmentId?: string;
  queueNumber?: number;
  visitType?: 'new' | 'followup';
  date?: Date;
  
  // Local UI fields
  createdAt?: Date;
  updatedAt?: Date;
}

// ✅ Add Medicine interface
interface Medicine {
  id: string;
  name: string;
  dosage?: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

// ✅ Add Prescription interface
interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  symptoms?: string;
  diagnosis: string[];
  vitals?: {
    bp?: string;
    pulse?: number;
    temp?: number;
  };
  investigations: string[];
  medicines: Medicine[];
  followUpDate?: Date;
  instructions?: string;
  fees?: number;
  createdAt: Date;
}

interface AppStore {
  doctor: Doctor | null;
  token: string | null;
  patients: Patient[];
  prescriptions: Prescription[]; // ✅ Update type
  queue: Patient[];
  isDarkMode: boolean;
  sidebarOpen: boolean;
  
  // Patient methods
  setDoctor: (doctor: Doctor | null) => void;
  setToken: (token: string | null) => void;
  setPatients: (patients: Patient[]) => void;
  setQueue: (queue: Patient[]) => void;
  addPatient: (patient: Patient) => void;
  addToQueue: (patient: Patient) => void;
  
  // ✅ Add these missing methods from Prescription component
  getPatientById: (id: string) => Patient | undefined;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  
  // Prescription methods
  addPrescription: (prescription: Omit<Prescription, 'id' | 'createdAt'>) => void;
  updatePrescription: (id: string, updates: Partial<Prescription>) => void;
  
  // UI methods
  toggleDarkMode: () => void;
  setSidebarOpen: (open: boolean) => void;
  logout: () => void;
}

// ✅ Default values
const defaultPatients: Patient[] = [];
const defaultPrescriptions: Prescription[] = [];
const defaultQueue: Patient[] = [];

const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
};

const getStoredDoctor = (): Doctor | null => {
  try {
    const doctorStr = localStorage.getItem('doctor');
    return doctorStr ? JSON.parse(doctorStr) : null;
  } catch {
    return null;
  }
};

export const useAppStore = create<AppStore>((set, get) => ({
  doctor: getStoredDoctor(),
  token: getStoredToken(),
  patients: defaultPatients,
  prescriptions: defaultPrescriptions,
  queue: defaultQueue,
  isDarkMode: false,
  sidebarOpen: true,
  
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
  
  setPatients: (patients) => set({ patients }),
  
  setQueue: (queue) => set({ queue }),
  
  addPatient: (patient) => 
    set((state) => ({ 
      patients: [...state.patients, { 
        ...patient, 
        id: patient.id || Date.now().toString(),
        status: patient.status || 'waiting'
      }] 
    })),
  
  addToQueue: (patient) => 
    set((state) => ({ 
      queue: [...state.queue, { 
        ...patient, 
        id: patient.id || Date.now().toString() 
      }] 
    })),
  
  // ✅ Add missing patient methods
  getPatientById: (id: string) => {
    const state = get();
    return state.patients.find(patient => 
      patient.id === id || patient._id === id
    );
  },
  
  updatePatient: (id: string, updates: Partial<Patient>) => 
    set((state) => ({
      patients: state.patients.map(patient => 
        (patient.id === id || patient._id === id) 
          ? { ...patient, ...updates }
          : patient
      )
    })),
  
  // ✅ Add prescription methods
  addPrescription: (prescriptionData) => 
    set((state) => {
      const newPrescription: Prescription = {
        ...prescriptionData,
        id: Date.now().toString(),
        createdAt: new Date()
      };
      return {
        prescriptions: [...state.prescriptions, newPrescription]
      };
    }),
  
  updatePrescription: (id: string, updates: Partial<Prescription>) => 
    set((state) => ({
      prescriptions: state.prescriptions.map(prescription => 
        prescription.id === id 
          ? { ...prescription, ...updates }
          : prescription
      )
    })),
  
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('doctor');
    set({ 
      doctor: null, 
      token: null,
      patients: defaultPatients,
      prescriptions: defaultPrescriptions,
      queue: defaultQueue,
      isDarkMode: false,
      sidebarOpen: true
    });
  },
}));

// ✅ Export Medicine interface for Prescription component
export type { Medicine, Prescription };