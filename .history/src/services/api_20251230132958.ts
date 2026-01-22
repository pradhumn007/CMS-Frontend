import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Master data APIs
export const masterService = {
  getMedicalHistoryOptions: async (): Promise<string[]> => {
    try {
      const response = await api.get('/master/history');
      
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching medical history:', error);
      return [];
    }
  },
  
  getComplaintOptions: async (): Promise<string[]> => {
    try {
      const response = await api.get('/master/complaint');
      
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching complaints:', error);
      return [];
    }
  },
  
  getAllergyOptions: async (): Promise<string[]> => {
    try {
      const response = await api.get('/master/allergy');
      
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching allergies:', error);
      return [];
    }
  },
  
  getDiagnosisOptions: async (): Promise<string[]> => {
    try {
      const response = await api.get('/master/diagnosis');
      console.log('Diagnosis API Response:', response.data);
      
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching diagnosis:', error);
      return [];
    }
  },
  
  getInvestigationOptions: async (): Promise<string[]> => {
    try {
      const response = await api.get('/master/investigation');
      console.log('Investigation API Response:', response.data);
      
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching investigations:', error);
      return [];
    }
  },
  
  getMedicineOptions: async (): Promise<string[]> => {
    try {
      const response = await api.get('/master/medicine');
      console.log('Medicine API Response:', response.data);
      
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching medicines:', error);
      return [];
    }
  },
};

// Prescription APIs
export const prescriptionService = {
  createPrescription: async (prescriptionData: any) => {
    try {
      const response = await api.post('/prescriptions', prescriptionData);
      return response.data;
    } catch (error) {
      console.error('Error creating prescription:', error);
      throw error;
    }
  },
  
  createCompletePrescription: async (prescriptionData: any) => {
    try {
      const response = await api.post('/prescriptions/complete', prescriptionData);
      return response.data;
    } catch (error) {
      console.error('Error creating complete prescription:', error);
      throw error;
    }
  },
  
  getPatientPrescriptions: async (uhid: string) => {
    try {
      const response = await api.get(`/prescriptions/patient/${uhid}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient prescriptions:', error);
      throw error;
    }
  },
  
  getTodayPrescriptions: async () => {
    try {
      const response = await api.get('/prescriptions/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching today prescriptions:', error);
      throw error;
    }
  },
  
  printPrescription: async (id: string) => {
    try {
      const response = await api.get(`/prescriptions/${id}/print`);
      return response.data;
    } catch (error) {
      console.error('Error printing prescription:', error);
      throw error;
    }
  },
};

// Patient APIs
export const patientService = {
  registerPatient: async (patientData: any) => {
    const response = await api.post('/patients/register', patientData);
    return response.data;
  },
  
  // ✅ UPDATED: Search with follow-up detection
  searchPatient: async (query: string) => {
    try {
      // Use new API that returns patient with history info
      const response = await api.get(`/patients/search/${query}`);
      return response.data;
    } catch (error) {
      // Fallback to old API
      console.log('Using fallback search API');
      const response = await api.get('/patients/search', { params: { q: query } });
      return response.data;
    }
  },
  
  getPatientByUHID: async (uhid: string) => {
    const response = await api.get(`/patients/uhid/${uhid}`);
    return response.data;
  },
  
  getPatientHistory: async (uhid: string) => {
    const response = await api.get(`/patients/${uhid}/history`);
    return response.data;
  },
};

// Auth service
export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (doctorData: any) => {
    const response = await api.post('/auth/register', doctorData);
    return response.data;
  },
  
  getCurrentDoctor: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const appointmentService = {
  getQueue: async () => {
    try {
      const response = await api.get('/appointments/queue');
      return response.data;
    } catch (error) {
      console.error('Error fetching queue:', error);
      throw error;
    }
  },
  
  getTodayAppointments: async () => {
    try {
      const response = await api.get('/appointments/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching today appointments:', error);
      throw error;
    }
  },
  
  updateStatus: async (id: string, status: string) => {
    try {
      const response = await api.put(`/appointments/${id}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating appointment status:', error);
      throw error;
    }
  },
  
  getAllTodayAppointments: async () => {
    try {
      const response = await api.get('/appointments/all-today');
      return response.data;
    } catch (error) {
      console.error('Error fetching all appointments:', error);
      throw error;
    }
  },
  
  callNextPatient: async () => {
    try {
      const response = await api.put('/appointments/next');
      return response.data;
    } catch (error) {
      console.error('Error calling next patient:', error);
      throw error;
    }
  },
};

export default api;