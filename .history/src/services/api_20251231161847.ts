import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ FIXED: Token interceptor properly
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    // ✅ Debug log
    console.log('✅ API Request with token:', token.substring(0, 20) + '...');
  } else {
    console.warn('⚠️ No token found in localStorage');
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log(`✅ API ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`);
    return response;
  },
  (error) => {
    console.error(`❌ API Error ${error.config?.method?.toUpperCase()} ${error.config?.url}:`, {
      status: error.response?.status,
      message: error.response?.data?.message
    });
    
    if (error.response?.status === 401) {
      console.log('🔒 Unauthorized, redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('doctor');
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

// ✅ COMPLETE: Prescription APIs - ALL ENDPOINTS INCLUDED
export const prescriptionService = {
  // ✅ Existing APIs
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
  
  // ✅ Get patient prescriptions (existing)
  getPatientPrescriptions: async (uhid: string, page?: number, limit?: number) => {
    try {
      const params: any = {};
      if (page) params.page = page;
      if (limit) params.limit = limit;
      
      const response = await api.get(`/prescriptions/patient/${uhid}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching patient prescriptions:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Get patient's last prescription only
  getLastPrescription: async (uhid: string) => {
    try {
      const response = await api.get(`/prescriptions/patient/${uhid}/last`);
      return response.data;
    } catch (error) {
      console.error('Error fetching last prescription:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Get all prescriptions with pagination and filters
  getAllPrescriptions: async (page?: number, limit?: number, filters?: any) => {
    try {
      const params: any = { page, limit, ...filters };
      const response = await api.get('/prescriptions', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching all prescriptions:', error);
      throw error;
    }
  },
  
  // ✅ Get today's prescriptions (existing)
  getTodayPrescriptions: async () => {
    try {
      const response = await api.get('/prescriptions/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching today prescriptions:', error);
      throw error;
    }
  },
  
  // ✅ Print prescription (existing)
  printPrescription: async (id: string) => {
    try {
      const response = await api.get(`/prescriptions/${id}/print`);
      return response.data;
    } catch (error) {
      console.error('Error printing prescription:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Get dashboard statistics
  getDashboardStats: async (period: string = 'today') => {
    try {
      const response = await api.get('/prescriptions/stats/dashboard', {
        params: { period }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Search prescriptions
  searchPrescriptions: async (query: string, type: string = 'all') => {
    try {
      const response = await api.get('/prescriptions/search', {
        params: { query, type }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching prescriptions:', error);
      throw error;
    }
  },
};

// ✅ COMPLETE: Patient APIs - ALL ENDPOINTS INCLUDED
export const patientService = {
  // ✅ Register patient (existing)
  registerPatient: async (patientData: any) => {
    const response = await api.post('/patients/register', patientData);
    return response.data;
  },
  
  // ✅ Search patient with query params (existing)
  searchPatient: async (query: string) => {
    try {
      const response = await api.get('/patients/search', { 
        params: { q: query.trim() } 
      });
      return response.data;
    } catch (error: any) {
      console.error('Search error:', error);
      return {
        success: false,
        message: 'Search failed',
        data: null
      };
    }
  },
  
  // ✅ Search patient directly (existing)
  searchPatientDirect: async (query: string) => {
    try {
      const response = await api.get(`/patients/search/${encodeURIComponent(query.trim())}`);
      return response.data;
    } catch (error: any) {
      console.error('Direct search error:', error);
      return {
        success: false,
        message: 'Patient not found',
        data: null
      };
    }
  },
  
  // ✅ Get patient by UHID (existing)
  getPatientByUHID: async (uhid: string) => {
    try {
      const response = await api.get(`/patients/uhid/${uhid}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient by UHID:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Get patient by ID (for frontend compatibility)
  getPatientById: async (patientId: string) => {
    try {
      const response = await api.get(`/patients/id/${patientId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient by ID:', error);
      // Fallback to search
      try {
        const searchResponse = await api.get('/patients/search', { 
          params: { q: patientId } 
        });
        return searchResponse.data;
      } catch (searchError) {
        throw error; // Throw original error
      }
    }
  },
  
  // ✅ Get patient history (existing)
  getPatientHistory: async (uhid: string) => {
    try {
      const response = await api.get(`/patients/${uhid}/history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient history:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Create follow-up appointment
  createFollowup: async (patientId: string) => {
    try {
      const response = await api.post('/appointments/followup', { patientId });
      return response.data;
    } catch (error) {
      console.error('Error creating follow-up:', error);
      throw error;
    }
  },
};

// ✅ Auth service (existing - no changes needed)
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
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Error fetching current doctor:', error);
      throw error;
    }
  },
};

// ✅ COMPLETE: Appointment service - ALL ENDPOINTS INCLUDED
export const appointmentService = {
  // ✅ Existing APIs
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
  
  // ✅ NEW: Create follow-up appointment
  createFollowupAppointment: async (patientId: string) => {
    try {
      const response = await api.post('/appointments/followup', { patientId });
      return response.data;
    } catch (error) {
      console.error('Error creating follow-up appointment:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Get appointment by patient ID
  getAppointmentByPatient: async (patientId: string) => {
    try {
      const response = await api.get(`/appointments/patient/${patientId}/today`);
      return response.data;
    } catch (error) {
      console.error('Error fetching appointment:', error);
      throw error;
    }
  },
};

// ✅ Test API function (optional)
export const testAPI = {
  checkConnection: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('API connection test failed:', error);
      return { success: false, message: 'API server not reachable' };
    }
  },
  
  checkAuth: async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Token in localStorage:', token ? 'Present' : 'Missing');
      console.log('Token value:', token ? token.substring(0, 20) + '...' : 'N/A');
      return !!token;
    } catch (error) {
      console.error('Auth check failed:', error);
      return false;
    }
  },
};

export default api;