// import axios from 'axios';

// const API_BASE_URL = 'http://localhost:5000/api';

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem('token');
//       window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }
// );

// // Master data APIs
// export const masterService = {
//   getMedicalHistoryOptions: async (): Promise<string[]> => {
//     try {
//       const response = await api.get('/master/history');
      
//       if (response.data.success && Array.isArray(response.data.data)) {
//         return response.data.data.map((item: any) => item.name || String(item));
//       }
//       return [];
//     } catch (error) {
//       console.error('Error fetching medical history:', error);
//       return [];
//     }
//   },
  
//   getComplaintOptions: async (): Promise<string[]> => {
//     try {
//       const response = await api.get('/master/complaint');
      
//       if (response.data.success && Array.isArray(response.data.data)) {
//         return response.data.data.map((item: any) => item.name || String(item));
//       }
//       return [];
//     } catch (error) {
//       console.error('Error fetching complaints:', error);
//       return [];
//     }
//   },
  
//   getAllergyOptions: async (): Promise<string[]> => {
//     try {
//       const response = await api.get('/master/allergy');
      
//       if (response.data.success && Array.isArray(response.data.data)) {
//         return response.data.data.map((item: any) => item.name || String(item));
//       }
//       return [];
//     } catch (error) {
//       console.error('Error fetching allergies:', error);
//       return [];
//     }
//   },
  
//   getDiagnosisOptions: async (): Promise<string[]> => {
//     try {
//       const response = await api.get('/master/diagnosis');
//       console.log('Diagnosis API Response:', response.data);
      
//       if (response.data.success && Array.isArray(response.data.data)) {
//         return response.data.data.map((item: any) => item.name || String(item));
//       }
//       return [];
//     } catch (error) {
//       console.error('Error fetching diagnosis:', error);
//       return [];
//     }
//   },
  
//   getInvestigationOptions: async (): Promise<string[]> => {
//     try {
//       const response = await api.get('/master/investigation');
//       console.log('Investigation API Response:', response.data);
      
//       if (response.data.success && Array.isArray(response.data.data)) {
//         return response.data.data.map((item: any) => item.name || String(item));
//       }
//       return [];
//     } catch (error) {
//       console.error('Error fetching investigations:', error);
//       return [];
//     }
//   },
  
//   getMedicineOptions: async (): Promise<string[]> => {
//     try {
//       const response = await api.get('/master/medicine');
//       console.log('Medicine API Response:', response.data);
      
//       if (response.data.success && Array.isArray(response.data.data)) {
//         return response.data.data.map((item: any) => item.name || String(item));
//       }
//       return [];
//     } catch (error) {
//       console.error('Error fetching medicines:', error);
//       return [];
//     }
//   },
// };

// // Prescription APIs
// export const prescriptionService = {
//   createPrescription: async (prescriptionData: any) => {
//     try {
//       const response = await api.post('/prescriptions', prescriptionData);
//       return response.data;
//     } catch (error) {
//       console.error('Error creating prescription:', error);
//       throw error;
//     }
//   },
  
//   createCompletePrescription: async (prescriptionData: any) => {
//     try {
//       const response = await api.post('/prescriptions/complete', prescriptionData);
//       return response.data;
//     } catch (error) {
//       console.error('Error creating complete prescription:', error);
//       throw error;
//     }
//   },
  
//   getPatientPrescriptions: async (uhid: string) => {
//     try {
//       const response = await api.get(`/prescriptions/patient/${uhid}`);
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching patient prescriptions:', error);
//       throw error;
//     }
//   },
  
//   getTodayPrescriptions: async () => {
//     try {
//       const response = await api.get('/prescriptions/today');
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching today prescriptions:', error);
//       throw error;
//     }
//   },
  
//   printPrescription: async (id: string) => {
//     try {
//       const response = await api.get(`/prescriptions/${id}/print`);
//       return response.data;
//     } catch (error) {
//       console.error('Error printing prescription:', error);
//       throw error;
//     }
//   },
// };

// // Patient APIs
// export const patientService = {
//   registerPatient: async (patientData: any) => {
//     const response = await api.post('/patients/register', patientData);
//     return response.data;
//   },
  
//   // ✅ UPDATED: Search with follow-up detection
//   searchPatient: async (query: string) => {
//     try {
//       // Use new API that returns patient with history info
//       const response = await api.get(`/patients/search/${query}`);
//       return response.data;
//     } catch (error) {
//       // Fallback to old API
//       console.log('Using fallback search API');
//       const response = await api.get('/patients/search', { params: { q: query } });
//       return response.data;
//     }
//   },
  
//   getPatientByUHID: async (uhid: string) => {
//     const response = await api.get(`/patients/uhid/${uhid}`);
//     return response.data;
//   },
  
//   getPatientHistory: async (uhid: string) => {
//     const response = await api.get(`/patients/${uhid}/history`);
//     return response.data;
//   },
// };

// // Auth service
// export const authService = {
//   login: async (email: string, password: string) => {
//     const response = await api.post('/auth/login', { email, password });
//     return response.data;
//   },
  
//   register: async (doctorData: any) => {
//     const response = await api.post('/auth/register', doctorData);
//     return response.data;
//   },
  
//   getCurrentDoctor: async () => {
//     const response = await api.get('/auth/me');
//     return response.data;
//   },
// };

// export const appointmentService = {
//   getQueue: async () => {
//     try {
//       const response = await api.get('/appointments/queue');
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching queue:', error);
//       throw error;
//     }
//   },
  
//   getTodayAppointments: async () => {
//     try {
//       const response = await api.get('/appointments/today');
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching today appointments:', error);
//       throw error;
//     }
//   },
  
//   updateStatus: async (id: string, status: string) => {
//     try {
//       const response = await api.put(`/appointments/${id}/status`, { status });
//       return response.data;
//     } catch (error) {
//       console.error('Error updating appointment status:', error);
//       throw error;
//     }
//   },
  
//   getAllTodayAppointments: async () => {
//     try {
//       const response = await api.get('/appointments/all-today');
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching all appointments:', error);
//       throw error;
//     }
//   },
  
//   callNextPatient: async () => {
//     try {
//       const response = await api.put('/appointments/next');
//       return response.data;
//     } catch (error) {
//       console.error('Error calling next patient:', error);
//       throw error;
//     }
//   },
// };

// export default api;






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

// ✅ FIXED: Patient APIs - Search properly implemented
export const patientService = {
  registerPatient: async (patientData: any) => {
    const response = await api.post('/patients/register', patientData);
    return response.data;
  },
  
  // ✅ FIXED: Smart search with proper error handling
  searchPatient: async (query: string) => {
    try {
      // Step 1: Trim and clean the query
      const cleanQuery = query.trim();
      console.log('🔍 Searching patient with:', cleanQuery);
      
      // Step 2: Try direct search first (route params)
      try {
        console.log('Trying direct search API...');
        const response = await api.get(`/patients/search/${encodeURIComponent(cleanQuery)}`);
        
        if (response.data.success) {
          console.log('✅ Direct search successful:', response.data);
          return response.data;
        }
      } catch (directError: any) {
        console.log('Direct search failed:', directError.response?.status || directError.message);
      }
      
      // Step 3: Try query params search
      try {
        console.log('Trying query params search...');
        const response = await api.get('/patients/search', { 
          params: { q: cleanQuery } 
        });
        
        if (response.data.success) {
          console.log('✅ Query params search successful:', response.data);
          return response.data;
        }
      } catch (paramsError: any) {
        console.log('Query params search failed:', paramsError.response?.status || paramsError.message);
      }
      
      // Step 4: Try UHID search as last resort
      try {
        console.log('Trying UHID search...');
        const response = await api.get(`/patients/uhid/${cleanQuery}`);
        
        if (response.data.success) {
          console.log('✅ UHID search successful:', response.data);
          return response.data;
        }
      } catch (uhidError: any) {
        console.log('UHID search failed:', uhidError.response?.status || uhidError.message);
      }
      
      // All methods failed
      console.log('❌ All search methods failed');
      return {
        success: false,
        message: 'Patient not found',
        data: null
      };
      
    } catch (error: any) {
      console.error('Unexpected search error:', error);
      return {
        success: false,
        message: 'Search failed. Please try again.',
        data: null
      };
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
  
  getPatientByUHID: async (uhid: string) => {
    try {
      const response = await api.get(`/patients/uhid/${uhid}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient by UHID:', error);
      throw error;
    }
  },
  
  getPatientHistory: async (uhid: string) => {
    try {
      const response = await api.get(`/patients/${uhid}/history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient history:', error);
      throw error;
    }
  },
  
  // ✅ NEW: Get patient by ID
  getPatientById: async (patientId: string) => {
    try {
      const response = await api.get(`/patients/id/${patientId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient by ID:', error);
      throw error;
    }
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
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Error fetching current doctor:', error);
      throw error;
    }
  },
};

// ✅ FIXED: Appointment service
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

// ✅ NEW: Test API function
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
  
  testSearch: async (query: string) => {
    console.log('🧪 Testing search for:', query);
    console.log('Available endpoints:');
    console.log('1. GET /patients/search/:query');
    console.log('2. GET /patients/search?q=:query');
    console.log('3. GET /patients/uhid/:uhid');
    
    const results = {
      directSearch: null,
      paramsSearch: null,
      uhidSearch: null
    };
    
    try {
      // Test direct search
      try {
        const response = await api.get(`/patients/search/${encodeURIComponent(query.trim())}`);
        results.directSearch = {
          success: response.data.success,
          status: response.status,
          data: response.data
        };
      } catch (error: any) {
        results.directSearch = {
          success: false,
          status: error.response?.status,
          error: error.message
        };
      }
      
      // Test params search
      try {
        const response = await api.get('/patients/search', { params: { q: query.trim() } });
        results.paramsSearch = {
          success: response.data.success,
          status: response.status,
          data: response.data
        };
      } catch (error: any) {
        results.paramsSearch = {
          success: false,
          status: error.response?.status,
          error: error.message
        };
      }
      
      // Test UHID search
      try {
        const response = await api.get(`/patients/uhid/${query.trim()}`);
        results.uhidSearch = {
          success: response.data.success,
          status: response.status,
          data: response.data
        };
      } catch (error: any) {
        results.uhidSearch = {
          success: false,
          status: error.response?.status,
          error: error.message
        };
      }
      
      console.log('🧪 Test Results:', results);
      return results;
      
    } catch (error) {
      console.error('Test failed:', error);
      return { error: 'Test failed' };
    }
  }
};

export default api;