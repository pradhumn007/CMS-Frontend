import axios from 'axios';

// const API_BASE_URL = 'http://localhost:5000/api';
const API_BASE_URL = 'https://final-backendcms-tijw.onrender.com/api';
// const API_BASE_URL = 'https://api.ashishcbortho.com/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Token interceptor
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
      localStorage.removeItem('doctor');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== MASTER SERVICE ====================
export const masterService = {
  // ✅ 1. Get all medicines
  getAllMedicines: async (): Promise<any[]> => {
    try {
      const response = await api.get('/master/medicine');
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Error fetching all medicines:', error);
      return [];
    }
  },
  
  // ✅ 2. Get medicines by name search
  getMedicineOptions: async (category?: string): Promise<string[]> => {
    try {
      let url = '/master/medicine';
      if (category && category !== 'all') {
        url = `/master/medicine/category/${category}`;
      }
      const response = await api.get(url);
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching medicine options:', error);
      return [];
    }
  },
  
  // ✅ 3. Get medicines by specific category
  getMedicinesByCategory: async (category: string): Promise<any[]> => {
    try {
      const response = await api.get(`/master/medicine/category/${category}`);
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error(`Error fetching medicines by category ${category}:`, error);
      return [];
    }
  },
  
  // ✅ 4. Add new medicine with category
  addMedicine: async (name: string, category: string = 'other'): Promise<any> => {
    try {
      const response = await api.post('/master/medicine', { name, category });
      return response.data;
    } catch (error) {
      console.error('Error adding medicine:', error);
      throw error;
    }
  },
  
  // ✅ 5. Update medicine
  updateMedicine: async (id: string, data: { name?: string, category?: string }): Promise<any> => {
    try {
      const response = await api.put(`/master/medicine/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating medicine:', error);
      throw error;
    }
  },
  
  // ✅ 6. Delete medicine
  deleteMedicine: async (id: string): Promise<any> => {
    try {
      const response = await api.delete(`/master/medicine/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting medicine:', error);
      throw error;
    }
  },
  
  // ✅ Other master data functions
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
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map((item: any) => item.name || String(item));
      }
      return [];
    } catch (error) {
      console.error('Error fetching investigations:', error);
      return [];
    }
  },
};

// ==================== PRESCRIPTION SERVICE ====================
export const prescriptionService = {
  // ✅ CREATE ROUTES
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
  
  // ✅ EDIT ROUTES
  editPrescription: async (id: string, data: any) => {
    try {
      const response = await api.patch(`/prescriptions/${id}/edit`, data);
      return response.data;
    } catch (error) {
      console.error('Error editing prescription:', error);
      throw error;
    }
  },
  
  editMedicinesOnly: async (id: string, medicines: any[], reason?: string) => {
    try {
      const data: any = { medicines };
      if (reason) data.editReason = reason;
      const response = await api.patch(`/prescriptions/${id}/edit-medicines`, data);
      return response.data;
    } catch (error) {
      console.error('Error editing medicines:', error);
      throw error;
    }
  },
  
  createCorrectionPrescription: async (originalId: string, data: any) => {
    try {
      const response = await api.post(`/prescriptions/${originalId}/correction`, data);
      return response.data;
    } catch (error) {
      console.error('Error creating correction prescription:', error);
      throw error;
    }
  },
  
  // ✅ GET ROUTES
  getEditHistory: async (id: string) => {
    try {
      const response = await api.get(`/prescriptions/${id}/edit-history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching edit history:', error);
      throw error;
    }
  },
  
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
  
  getLastPrescription: async (uhid: string) => {
    try {
      const response = await api.get(`/prescriptions/patient/${uhid}/last`);
      return response.data;
    } catch (error) {
      console.error('Error fetching last prescription:', error);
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
  
  getPrescriptionById: async (id: string) => {
    try {
      const response = await api.get(`/prescriptions/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching prescription by ID:', error);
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
  
  // ✅ DASHBOARD & STATS ROUTES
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
  
  getTodayCollection: async () => {
    try {
      const response = await api.get('/prescriptions/reports/today-collection');
      return response.data;
    } catch (error) {
      console.error('Error fetching today collection:', error);
      throw error;
    }
  },
  
  getWeekCollection: async () => {
    try {
      const response = await api.get('/prescriptions/reports/week-collection');
      return response.data;
    } catch (error) {
      console.error('Error fetching week collection:', error);
      throw error;
    }
  },
  
  getMonthCollection: async () => {
    try {
      const response = await api.get('/prescriptions/reports/month-collection');
      return response.data;
    } catch (error) {
      console.error('Error fetching month collection:', error);
      throw error;
    }
  },
  
  getPrescriptionStats: async (startDate?: string, endDate?: string) => {
    try {
      const params: any = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const response = await api.get('/prescriptions/stats/prescriptions', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching prescription stats:', error);
      throw error;
    }
  },
  
  // ✅ PAYMENT ROUTES
  markPrescriptionAsPaid: async (id: string, paymentData: any) => {
    try {
      const response = await api.patch(`/prescriptions/${id}/pay`, paymentData);
      return response.data;
    } catch (error) {
      console.error('Error marking prescription as paid:', error);
      throw error;
    }
  },
  
  // ✅ SEARCH ROUTES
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
  
  // ✅ HEALTH CHECK
  healthCheck: async () => {
    try {
      const response = await api.get('/prescriptions/health');
      return response.data;
    } catch (error) {
      console.error('Error checking prescription health:', error);
      throw error;
    }
  },
  
  // ✅ EXPORT ROUTES
  exportPrescriptions: async (format: 'csv' | 'excel' = 'csv') => {
    try {
      const response = await api.get('/prescriptions/export', {
        params: { format }
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting prescriptions:', error);
      throw error;
    }
  },
  
  // ✅ UTILITY METHODS
  getFullPrescription: async (id: string) => {
    try {
      const prescriptionResponse = await api.get(`/prescriptions/${id}`);
      if (!prescriptionResponse.data.success) {
        throw new Error('Prescription not found');
      }
      const prescription = prescriptionResponse.data.prescription || prescriptionResponse.data.data;
      const patientResponse = await api.get(`/patients/uhid/${prescription.uhid}`);
      return {
        success: true,
        prescription,
        patient: patientResponse.data.data,
        fullData: {
          ...prescription,
          patientInfo: patientResponse.data.data
        }
      };
    } catch (error) {
      console.error('Error fetching full prescription:', error);
      throw error;
    }
  },
  
  getPrescriptionsWithPatients: async (page?: number, limit?: number) => {
    try {
      const prescriptionsResponse = await prescriptionService.getAllPrescriptions(page, limit);
      if (!prescriptionsResponse.success || !Array.isArray(prescriptionsResponse.prescriptions)) {
        return prescriptionsResponse;
      }
      const enhancedPrescriptions = await Promise.all(
        prescriptionsResponse.prescriptions.map(async (pres: any) => {
          try {
            const patientResponse = await api.get(`/patients/uhid/${pres.uhid}`);
            return {
              ...pres,
              patientInfo: patientResponse.data.data || {}
            };
          } catch (error) {
            console.error(`Error fetching patient for UHID ${pres.uhid}:`, error);
            return pres;
          }
        })
      );
      return {
        ...prescriptionsResponse,
        prescriptions: enhancedPrescriptions
      };
    } catch (error) {
      console.error('Error fetching prescriptions with patients:', error);
      throw error;
    }
  }
};

// ==================== PATIENT SERVICE ====================
export const patientService = {
  // ✅ Register patient
  registerPatient: async (patientData: any) => {
    const response = await api.post('/patients/register', patientData);
    return response.data;
  },
  
  // ✅ Search patient with query params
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
  
  // ✅ Search patient directly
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
  
  // ✅ Get patient by UHID
  getPatientByUHID: async (uhid: string) => {
    try {
      const response = await api.get(`/patients/uhid/${uhid}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient by UHID:', error);
      throw error;
    }
  },
  
  // ✅ Get patient by ID
  getPatientById: async (patientId: string) => {
    try {
      const response = await api.get(`/patients/${patientId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient by ID:', error);
      return {
        success: false,
        message: 'Patient not found',
        data: null
      };
    }
  },
  
  // ✅ Get patient history
  getPatientHistory: async (uhid: string) => {
    try {
      const response = await api.get(`/patients/${uhid}/history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching patient history:', error);
      throw error;
    }
  },
  
  // ✅ Create follow-up appointment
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

// ==================== AUTH SERVICE ====================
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
  
  logout: async () => {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  },
};

// ==================== APPOINTMENT SERVICE ====================
export const appointmentService = {
  // ✅ Get queue
  getQueue: async () => {
    try {
      const response = await api.get('/appointments/queue');
      return response.data;
    } catch (error) {
      console.error('Error fetching queue:', error);
      throw error;
    }
  },
  
  // ✅ Get today appointments
  getTodayAppointments: async () => {
    try {
      const response = await api.get('/appointments/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching today appointments:', error);
      throw error;
    }
  },
  
  // ✅ Update status
  updateStatus: async (id: string, status: string) => {
    try {
      const response = await api.put(`/appointments/${id}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating appointment status:', error);
      throw error;
    }
  },
  
  // ✅ Get all today appointments
  getAllTodayAppointments: async () => {
    try {
      const response = await api.get('/appointments/all-today');
      return response.data;
    } catch (error) {
      console.error('Error fetching all appointments:', error);
      throw error;
    }
  },
  
  // ✅ Call next patient
  callNextPatient: async () => {
    try {
      const response = await api.put('/appointments/next');
      return response.data;
    } catch (error) {
      console.error('Error calling next patient:', error);
      throw error;
    }
  },
  
  // ✅ Create follow-up appointment
  createFollowupAppointment: async (patientId: string) => {
    try {
      const response = await api.post('/appointments/followup', { patientId });
      return response.data;
    } catch (error) {
      console.error('Error creating follow-up appointment:', error);
      throw error;
    }
  },
  
  // ✅ Get or create appointment
  getOrCreateAppointment: async (patientId: string) => {
    try {
      const existingResponse = await api.get(`/appointments/patient/${patientId}/today`);
      if (existingResponse.data.success && existingResponse.data.data && 
          existingResponse.data.data.length > 0) {
        return existingResponse.data.data[0];
      }
      const createResponse = await api.post('/appointments/followup', { patientId });
      return createResponse.data;
    } catch (error) {
      console.error('Error in getOrCreateAppointment:', error);
      throw error;
    }
  },
  
  // ✅ Get appointment by patient ID
  getAppointmentByPatient: async (patientId: string) => {
    try {
      const response = await api.get(`/appointments/patient/${patientId}/today`);
      return response.data;
    } catch (error) {
      console.error('Error fetching appointment:', error);
      throw error;
    }
  },
  
  // ✅ Get appointment by ID
  getAppointmentById: async (id: string) => {
    try {
      const response = await api.get(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching appointment by ID:', error);
      throw error;
    }
  },
  
  // ✅ Cancel appointment
  cancelAppointment: async (id: string, reason?: string) => {
    try {
      const response = await api.put(`/appointments/${id}/cancel`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error canceling appointment:', error);
      throw error;
    }
  },
  
  // ✅ Reschedule appointment
  rescheduleAppointment: async (id: string, newDate: string, newTime: string) => {
    try {
      const response = await api.put(`/appointments/${id}/reschedule`, { 
        newDate, 
        newTime 
      });
      return response.data;
    } catch (error) {
      console.error('Error rescheduling appointment:', error);
      throw error;
    }
  },
  
  // ✅ Get appointment history
  getAppointmentHistory: async (patientId: string) => {
    try {
      const response = await api.get(`/appointments/patient/${patientId}/history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching appointment history:', error);
      throw error;
    }
  },
  
  // ✅ Get upcoming appointments
  getUpcomingAppointments: async (days: number = 7) => {
    try {
      const response = await api.get('/appointments/upcoming', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching upcoming appointments:', error);
      throw error;
    }
  },
};

// ==================== DOCTOR SERVICE ====================
export const doctorService = {
  // ✅ Get doctor profile
  getProfile: async () => {
    try {
      const response = await api.get('/doctors/profile');
      return response.data;
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
      throw error;
    }
  },
  
  // ✅ Update doctor profile
  updateProfile: async (profileData: any) => {
    try {
      const response = await api.put('/doctors/profile', profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating doctor profile:', error);
      throw error;
    }
  },
  
  // ✅ Update clinic settings
  updateClinicSettings: async (settings: any) => {
    try {
      const response = await api.put('/doctors/clinic-settings', settings);
      return response.data;
    } catch (error) {
      console.error('Error updating clinic settings:', error);
      throw error;
    }
  },
  
  // ✅ Get clinic settings
  getClinicSettings: async () => {
    try {
      const response = await api.get('/doctors/clinic-settings');
      return response.data;
    } catch (error) {
      console.error('Error fetching clinic settings:', error);
      throw error;
    }
  },
  
  // ✅ Get doctor statistics
  getDoctorStats: async (period: string = 'month') => {
    try {
      const response = await api.get('/doctors/stats', {
        params: { period }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching doctor stats:', error);
      throw error;
    }
  },
};

// ==================== ANALYTICS SERVICE ====================
export const analyticsService = {
  // ✅ Get revenue analytics
  getRevenueAnalytics: async (startDate: string, endDate: string) => {
    try {
      const response = await api.get('/analytics/revenue', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching revenue analytics:', error);
      throw error;
    }
  },
  
  // ✅ Get patient analytics
  getPatientAnalytics: async (startDate: string, endDate: string) => {
    try {
      const response = await api.get('/analytics/patients', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching patient analytics:', error);
      throw error;
    }
  },
  
  // ✅ Get prescription analytics
  getPrescriptionAnalytics: async (startDate: string, endDate: string) => {
    try {
      const response = await api.get('/analytics/prescriptions', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching prescription analytics:', error);
      throw error;
    }
  },
  
  // ✅ Get medicine usage analytics
  getMedicineUsageAnalytics: async (startDate: string, endDate: string) => {
    try {
      const response = await api.get('/analytics/medicines', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching medicine usage analytics:', error);
      throw error;
    }
  },
  
  // ✅ Get top medicines
  getTopMedicines: async (limit: number = 10) => {
    try {
      const response = await api.get('/analytics/top-medicines', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching top medicines:', error);
      throw error;
    }
  },
  
  // ✅ Get top diagnoses
  getTopDiagnoses: async (limit: number = 10) => {
    try {
      const response = await api.get('/analytics/top-diagnoses', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching top diagnoses:', error);
      throw error;
    }
  },
};

// ==================== SETTINGS SERVICE ====================
export const settingsService = {
  // ✅ Get all settings
  getSettings: async () => {
    try {
      const response = await api.get('/settings');
      return response.data;
    } catch (error) {
      console.error('Error fetching settings:', error);
      throw error;
    }
  },
  
  // ✅ Update settings
  updateSettings: async (settings: any) => {
    try {
      const response = await api.put('/settings', settings);
      return response.data;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  },
  
  // ✅ Get consultation fees
  getConsultationFees: async () => {
    try {
      const response = await api.get('/settings/consultation-fees');
      return response.data;
    } catch (error) {
      console.error('Error fetching consultation fees:', error);
      throw error;
    }
  },
  
  // ✅ Update consultation fees
  updateConsultationFees: async (fees: any) => {
    try {
      const response = await api.put('/settings/consultation-fees', fees);
      return response.data;
    } catch (error) {
      console.error('Error updating consultation fees:', error);
      throw error;
    }
  },
  
  // ✅ Get print settings
  getPrintSettings: async () => {
    try {
      const response = await api.get('/settings/print');
      return response.data;
    } catch (error) {
      console.error('Error fetching print settings:', error);
      throw error;
    }
  },
  
  // ✅ Update print settings
  updatePrintSettings: async (settings: any) => {
    try {
      const response = await api.put('/settings/print', settings);
      return response.data;
    } catch (error) {
      console.error('Error updating print settings:', error);
      throw error;
    }
  },
};

// ==================== TEST API ====================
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
      return !!token;
    } catch (error) {
      console.error('Auth check failed:', error);
      return false;
    }
  },
  
  checkBackendHealth: async () => {
    try {
      const response = await api.get('/health-check');
      return response.data;
    } catch (error) {
      console.error('Backend health check failed:', error);
      return { 
        success: false, 
        message: 'Backend not responding',
        timestamp: new Date().toISOString()
      };
    }
  },
  
  // ✅ Test all endpoints
  testAllEndpoints: async () => {
    const results = [];
    
    // Test prescription endpoints
    try {
      const prescriptionTest = await api.get('/prescriptions/health');
      results.push({
        service: 'Prescription',
        status: '✅ OK',
        message: prescriptionTest.data.message || 'Healthy'
      });
    } catch (error) {
      results.push({
        service: 'Prescription',
        status: '❌ FAILED',
        message: error.message
      });
    }
    
    // Test patient endpoints
    try {
      const patientTest = await api.get('/patients/health');
      results.push({
        service: 'Patient',
        status: '✅ OK',
        message: patientTest.data.message || 'Healthy'
      });
    } catch (error) {
      results.push({
        service: 'Patient',
        status: '❌ FAILED',
        message: 'Health endpoint not found'
      });
    }
    
    // Test auth endpoints
    try {
      const authTest = await api.get('/auth/health');
      results.push({
        service: 'Auth',
        status: '✅ OK',
        message: authTest.data.message || 'Healthy'
      });
    } catch (error) {
      results.push({
        service: 'Auth',
        status: '❌ FAILED',
        message: 'Health endpoint not found'
      });
    }
    
    return {
      success: results.every(r => r.status === '✅ OK'),
      timestamp: new Date().toISOString(),
      results
    };
  }
};

// ==================== NOTIFICATION SERVICE ====================
export const notificationService = {
  // ✅ Get notifications
  getNotifications: async (unreadOnly: boolean = false) => {
    try {
      const response = await api.get('/notifications', {
        params: { unreadOnly }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },
  
  // ✅ Mark as read
  markAsRead: async (notificationId: string) => {
    try {
      const response = await api.put(`/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },
  
  // ✅ Mark all as read
  markAllAsRead: async () => {
    try {
      const response = await api.put('/notifications/read-all');
      return response.data;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },
  
  // ✅ Delete notification
  deleteNotification: async (notificationId: string) => {
    try {
      const response = await api.delete(`/notifications/${notificationId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },
  
  // ✅ Clear all notifications
  clearAllNotifications: async () => {
    try {
      const response = await api.delete('/notifications/clear-all');
      return response.data;
    } catch (error) {
      console.error('Error clearing all notifications:', error);
      throw error;
    }
  },
};

// ==================== BACKUP SERVICE ====================
export const backupService = {
  // ✅ Create backup
  createBackup: async () => {
    try {
      const response = await api.post('/backup/create');
      return response.data;
    } catch (error) {
      console.error('Error creating backup:', error);
      throw error;
    }
  },
  
  // ✅ Get backups
  getBackups: async () => {
    try {
      const response = await api.get('/backup/list');
      return response.data;
    } catch (error) {
      console.error('Error fetching backups:', error);
      throw error;
    }
  },
  
  // ✅ Restore backup
  restoreBackup: async (backupId: string) => {
    try {
      const response = await api.post(`/backup/restore/${backupId}`);
      return response.data;
    } catch (error) {
      console.error('Error restoring backup:', error);
      throw error;
    }
  },
  
  // ✅ Delete backup
  deleteBackup: async (backupId: string) => {
    try {
      const response = await api.delete(`/backup/${backupId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting backup:', error);
      throw error;
    }
  },
  
  // ✅ Download backup
  downloadBackup: async (backupId: string) => {
    try {
      const response = await api.get(`/backup/download/${backupId}`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading backup:', error);
      throw error;
    }
  },
};

// ✅ Default export
export default api;