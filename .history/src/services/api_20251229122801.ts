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
  getMedicalHistoryOptions: async () => {
    try {
      const response = await api.get('/master/history');
      
      // Debug log
      console.log('Medical History API Response:', response.data);
      
      // Handle different response formats
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        return response.data.data;
      } else if (response.data && response.data.name) {
        // Single object case - return as array
        return [response.data];
      } else {
        console.warn('Unexpected medical history response format:', response.data);
        return [];
      }
    } catch (error) {
      console.error('Error fetching medical history:', error);
      return [];
    }
  },
  
  getComplaintOptions: async () => {
    try {
      const response = await api.get('/master/complaint');
      
      // Debug log
      console.log('Complaint API Response:', response.data);
      
      // Handle different response formats
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        return response.data.data;
      } else if (response.data && response.data.name) {
        // Single object case - return as array
        return [response.data];
      } else {
        console.warn('Unexpected complaint response format:', response.data);
        return [];
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
      return [];
    }
  },
  
  getAllergyOptions: async () => {
    try {
      const response = await api.get('/master/allergy');
      
      // Debug log
      console.log('Allergy API Response:', response.data);
      
      // Handle different response formats
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        return response.data.data;
      } else if (response.data && response.data.name) {
        // Single object case - return as array
        return [response.data];
      } else {
        console.warn('Unexpected allergy response format:', response.data);
        return [];
      }
    } catch (error) {
      console.error('Error fetching allergies:', error);
      return [];
    }
  },
};

// Patient APIs
export const patientService = {
  registerPatient: async (patientData: any) => {
    const response = await api.post('/patients/register', patientData);
    return response.data;
  },
  
  searchPatient: async (query: string) => {
    const response = await api.get('/patients/search', { params: { q: query } });
    return response.data;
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

export default api;