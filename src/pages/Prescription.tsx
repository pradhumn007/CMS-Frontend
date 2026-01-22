import { useEffect, useRef, useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

import {
  User,
  Phone,
  MapPin,
  Activity,
  Heart,
  Thermometer,
  Plus,
  Trash2,
  Printer,
  Save,
  ArrowLeft,
  Calendar,
  IndianRupee,
  Pill,
  Stethoscope,
  TestTube,
  ClipboardList,
  Bone,
  FileDown,
  History,
  Sparkles,
  CheckCircle2,
  Mic,
  Clock,
  CheckCircle,
  AlertCircle,
  Zap,
  Star,
  Pencil,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useAppStore, Medicine } from '@/stores/useAppStore';
import { masterService, prescriptionService, patientService, appointmentService } from '@/services/api';

const frequencyOptions = ['Once daily (OD)', 'Twice daily (BD)', 'Thrice daily (TDS)', 'Four times (QID)', 'SOS/As needed', 'Before meals', 'After meals', 'At bedtime (HS)'];
const durationOptions = ['3 days', '5 days', '7 days', '10 days', '14 days', '3 weeks', '1 month', '6 weeks', '2 months', '3 months'];

// 🔥 QUICK MEDICINE COMPONENT (UPDATED with Auto-fill)
const QuickMedicineButtons = ({ 
  medicines, 
  setMedicines,
  orthopedicMedicines 
}: { 
  medicines: Medicine[], 
  setMedicines: any,
  orthopedicMedicines: string[]
}) => {
  
  // Function to auto-detect dosage and frequency based on medicine name
  const getMedicineDefaults = (medicineName: string) => {
    const lowerName = medicineName.toLowerCase();
    
    // Tablets - Common patterns
    if (lowerName.includes('tablet') || lowerName.startsWith('t ')) {
      return {
        dosage: '1 tab',
        frequency: 'BD',
        duration: '5 days',
        instructions: 'After food'
      };
    }
    
    // Injections
    if (lowerName.includes('inj') || lowerName.includes('injection')) {
      return {
        dosage: '1 injection',
        frequency: 'SOS',
        duration: 'As advised',
        instructions: ''
      };
    }
    
    // Specific medicines with common prescriptions
    if (lowerName.includes('vitamin d') || lowerName.includes('vit d')) {
      return {
        dosage: '60K IU',
        frequency: 'Weekly',
        duration: '1 month',
        instructions: 'Morning'
      };
    }
    
    if (lowerName.includes('calcium')) {
      return {
        dosage: '500mg',
        frequency: 'BD',
        duration: '1 month',
        instructions: 'With milk'
      };
    }
    
    if (lowerName.includes('paracetamol') || lowerName.includes('dolo')) {
      return {
        dosage: '500mg',
        frequency: 'SOS',
        duration: '3 days',
        instructions: 'For fever/pain'
      };
    }
    
    if (lowerName.includes('omeprazole') || lowerName.includes('omez')) {
      return {
        dosage: '20mg',
        frequency: 'OD',
        duration: '10 days',
        instructions: 'Empty stomach'
      };
    }
    
    if (lowerName.includes('diclofenac') || lowerName.includes('aceclofenac')) {
      return {
        dosage: '50mg',
        frequency: 'BD',
        duration: '5 days',
        instructions: 'After food'
      };
    }
    
    if (lowerName.includes('multivitamin')) {
      return {
        dosage: '1 tab',
        frequency: 'OD',
        duration: '1 month',
        instructions: 'Morning'
      };
    }
    
    if (lowerName.includes('antacid')) {
      return {
        dosage: '1 tab',
        frequency: 'SOS',
        duration: '5 days',
        instructions: 'When required'
      };
    }
    
    // Default for any medicine
    return {
      dosage: '1 tab',
      frequency: 'BD',
      duration: '5 days',
      instructions: 'After food'
    };
  };

  return (
    <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-blue-600" />
          <p className="text-sm font-medium text-blue-800">Quick Add Medicines:</p>
        </div>
        <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
          {orthopedicMedicines.length} medicines
        </span>
      </div>
      
      {/* 🔥 ALL MEDICINES AS BUTTONS - API se WITH AUTO-FILL */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-1">
        {orthopedicMedicines.map((medicine, idx) => {
          // Check if already added
          const isAlreadyAdded = medicines.some(m => m.name === medicine);
          
          // Get auto-filled values
          const defaults = getMedicineDefaults(medicine);

          return (
            <button
              key={idx}
              onClick={() => {
                if (!isAlreadyAdded) {
                  const newMed = {
                    id: crypto.randomUUID(),
                    name: medicine,
                    dosage: defaults.dosage,
                    frequency: defaults.frequency,
                    duration: defaults.duration,
                    instructions: defaults.instructions
                  };
                  
                  setMedicines([...medicines, newMed]);
                }
              }}
              className={`px-3 py-2 rounded-lg border text-sm text-left transition-all ${
                isAlreadyAdded 
                  ? 'bg-green-100 border-green-300 text-green-700' 
                  : 'bg-white border-blue-300 hover:bg-blue-50 text-gray-700'
              }`}
              title={`${defaults.dosage} - ${defaults.frequency} - ${defaults.duration}`}
            >
              <div className="font-medium truncate">{medicine}</div>
              <div className="text-xs text-gray-500 mt-1 flex flex-col">
                <span>{defaults.dosage} • {defaults.frequency}</span>
                {isAlreadyAdded && (
                  <span className="text-green-600 text-xs">✓ Added</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Auto-fill info */}
      <div className="mt-3 pt-3 border-t border-blue-200">
        <p className="text-xs text-blue-600">
          💡 <strong>Auto-fill:</strong> Click any medicine to add with common dosage & frequency
        </p>
      </div>
    </div>
  );
};

// 🔥 QUICK DIAGNOSIS COMPONENT
const QuickDiagnosisButtons = ({ diagnosis, setDiagnosis }: { diagnosis: string[], setDiagnosis: any }) => {
  const commonDiagnosis = [
    "Knee Pain", "Back Pain", "Joint Pain", "Arthritis",
    "Fracture", "Sprain", "Muscle Pain", "Vitamin D Deficiency",
    "Osteoporosis", "Tendinitis", "Bursitis", "Sciatica"
  ];

  return (
    <div className="p-3 bg-green-50 rounded-xl border border-green-200">
      <div className="flex items-center gap-2 mb-2">
        <Star className="w-4 h-4 text-green-600" />
        <p className="text-sm font-medium text-green-800">Quick Select Diagnosis:</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {commonDiagnosis.map(diag => (
          <button
            key={diag}
            onClick={() => {
              if (!diagnosis.includes(diag)) {
                setDiagnosis([...diagnosis, diag]);
              }
            }}
            className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
              diagnosis.includes(diag) 
                ? 'bg-green-100 text-green-700 border-green-300' 
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {diagnosis.includes(diag) ? '✓ ' : ''}{diag}
          </button>
        ))}
      </div>
    </div>
  );
};

// 🔥 PROGRESS INDICATOR COMPONENT
const SimpleProgress = ({ symptoms, diagnosis, medicines, fees }: any) => {
  const completedItems = [
    symptoms.trim().length > 10,
    diagnosis.length > 0,
    medicines.length > 0,
    fees.length > 0
  ].filter(Boolean).length;

  const percentage = (completedItems / 4) * 100;

  const getStatusText = () => {
    if (percentage === 100) return 'Ready to Save! 🎯';
    if (percentage >= 75) return 'Almost Done! ✅';
    if (percentage >= 50) return 'Halfway There! 📝';
    return 'Getting Started... ✏️';
  };

  return (
    <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-white rounded-xl border">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700">Prescription Progress</span>
        <span className="font-bold text-blue-600">{percentage}%</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-blue-500 to-green-500"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Exam</span>
        <span>Diagnosis</span>
        <span>Medicines</span>
        <span>Fees</span>
      </div>
      <p className="text-xs text-center mt-2 text-blue-600 font-medium">
        {getStatusText()}
      </p>
    </div>
  );
};

// 🔥 MOBILE SAVE BUTTON COMPONENT
const MobileSaveButton = ({ handleSmartSave, isSaving, medicines }: any) => (
  <div className="lg:hidden fixed bottom-6 right-6 z-50">
    <button
      onClick={handleSmartSave}
      disabled={isSaving || medicines.length === 0}
      className={`px-6 py-3 rounded-full shadow-xl flex items-center gap-2 ${
        isSaving ? 'bg-gray-400' : 
        medicines.length === 0 ? 'bg-gray-300' : 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700'
      } text-white font-medium transition-all duration-300`}
    >
      {isSaving ? (
        <>
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Saving...
        </>
      ) : (
        <>
          <CheckCircle2 className="w-5 h-5" />
          Save & Print
        </>
      )}
    </button>
  </div>
);

export default function Prescription() {
  const { patientId } = useParams();
  const [searchParams] = useSearchParams();
  const rxId = searchParams.get('rx');
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { getPatientById, addPrescription, updatePatient, prescriptions, updatePrescription } = useAppStore();
  const printRef = useRef<HTMLDivElement>(null);

  // ✅ DEBUG LOGS
  console.log('🔍 ====== PRESCRIPTION PAGE LOADED ======');

  // ✅ API DATA STATES
  const [orthopedicMedicines, setOrthopedicMedicines] = useState<string[]>([]);
  const [orthopedicDiagnosis, setOrthopedicDiagnosis] = useState<string[]>([]);
  const [orthopedicInvestigations, setOrthopedicInvestigations] = useState<string[]>([]);
  const [loadingMasterData, setLoadingMasterData] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedPrescriptionId, setSavedPrescriptionId] = useState<string>('');

  const existingRx = rxId ? prescriptions.find((p) => p.id === rxId) : undefined;
  const resolvedPatientId = existingRx?.patientId || patientId || '';
  
  // ✅ GET PATIENT DATA
  const patient = useMemo(() => {
    if (location.state?.patientData) {
      console.log('✅ Using patient data from location state');
      return location.state.patientData;
    }
    
    const storePatient = getPatientById(resolvedPatientId);
    if (storePatient) {
      console.log('✅ Using patient data from store');
      return storePatient;
    }
    
    console.log('⚠️ Patient data not in location or store');
    return null;
  }, [location.state, getPatientById, resolvedPatientId]);

  // ✅ API se patient data fetch
  const [patientFromAPI, setPatientFromAPI] = useState<any>(null);
  const [loadingPatient, setLoadingPatient] = useState(false);

  useEffect(() => {
    if (patient) {
      console.log('🎯 Patient found, no API call needed');
      return;
    }

    if (!resolvedPatientId) {
      console.error('❌ No patient ID available');
      return;
    }

    const fetchPatientFromAPI = async () => {
      setLoadingPatient(true);
      console.log('🔄 Fetching patient from API for ID:', resolvedPatientId);
      
      try {
        let apiPatient = null;
        
        // Try patient API
        try {
          const response = await patientService.getPatientById(resolvedPatientId);
          console.log('📡 Patient API Response:', response);
          if (response.success) {
            apiPatient = response.data;
            console.log('✅ Patient loaded from patient API');
          }
        } catch (error) {
          console.log('Patient API failed, trying appointments...');
        }
        
        // Try appointments
        if (!apiPatient) {
          try {
            const appointments = await appointmentService.getAllTodayAppointments();
            if (appointments.success && appointments.data) {
              const matchingAppointment = appointments.data.find(
                (app: any) => app.patientId === resolvedPatientId || 
                          app.patientId?._id === resolvedPatientId ||
                          app._id === resolvedPatientId
              );
              
              if (matchingAppointment) {
                apiPatient = matchingAppointment.patientId || matchingAppointment;
                console.log('✅ Patient loaded from appointments');
              }
            }
          } catch (error) {
            console.error('Appointment API also failed');
          }
        }
        
        if (apiPatient) {
          setPatientFromAPI(apiPatient);
          updatePatient(apiPatient._id || apiPatient.id, apiPatient);
        }
      } catch (error) {
        console.error('❌ All attempts failed to fetch patient:', error);
      } finally {
        setLoadingPatient(false);
      }
    };

    fetchPatientFromAPI();
  }, [patient, resolvedPatientId, updatePatient]);

  // ✅ FINAL PATIENT
  const finalPatient = patient || patientFromAPI;
  
  console.log('🎯 Final patient object:', finalPatient);

  const [vitals, setVitals] = useState({
    bp: '',
    pulse: '',
    temp: '',
  });

  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState<string[]>([]);
  const [selectedInvestigations, setSelectedInvestigations] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [newMedicine, setNewMedicine] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  });
  const [followUpDate, setFollowUpDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [fees, setFees] = useState('');
  const [visitType, setVisitType] = useState<'new' | 'followup'>('new');
  const [patientHistory, setPatientHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // 🆕 EDIT MEDICINE STATES
  const [editingMedicineId, setEditingMedicineId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  });

  // 🔥 AUTO-FEE CALCULATION
  useEffect(() => {
    // Auto-set fee when visit type changes
    if (!fees) {
      if (visitType === 'followup') {
        setFees('150');
      } else if (visitType === 'new') {
        setFees('250');
      }
    }
  }, [visitType, fees]);

  // ✅ LOAD MASTER DATA FROM API
  useEffect(() => {
    const loadMasterData = async () => {
      try {
        setLoadingMasterData(true);
        
        const [medicinesData, diagnosisData, investigationsData] = await Promise.all([
          masterService.getMedicineOptions(),
          masterService.getDiagnosisOptions(),
          masterService.getInvestigationOptions()
        ]);
        
        console.log('Loaded master data from API:', {
          medicines: medicinesData,
          diagnosis: diagnosisData,
          investigations: investigationsData
        });
        
        setOrthopedicMedicines(medicinesData.length > 0 ? medicinesData : getFallbackMedicines());
        setOrthopedicDiagnosis(diagnosisData.length > 0 ? diagnosisData : getFallbackDiagnosis());
        setOrthopedicInvestigations(investigationsData.length > 0 ? investigationsData : getFallbackInvestigations());
        
      } catch (error) {
        console.error('Error loading master data:', error);
        toast({
          title: 'Warning',
          description: 'Using default prescription options',
          variant: 'default',
        });
        
        setOrthopedicMedicines(getFallbackMedicines());
        setOrthopedicDiagnosis(getFallbackDiagnosis());
        setOrthopedicInvestigations(getFallbackInvestigations());
      } finally {
        setLoadingMasterData(false);
      }
    };

    loadMasterData();
  }, [toast]);

  // ✅ LOAD PATIENT HISTORY
  useEffect(() => {
    const loadPatientHistory = async () => {
      if (!finalPatient?.uhid) {
        console.log('❌ No UHID available for patient history');
        return;
      }
      
      console.log('🔄 Loading patient history for UHID:', finalPatient.uhid);
      
      setLoadingHistory(true);
      try {
        const response = await prescriptionService.getPatientPrescriptions(finalPatient.uhid);
        
        console.log('📡 Patient History API Response:', response);
        
        if (response.success) {
          let prescriptions = [];
          
          if (Array.isArray(response.data)) {
            prescriptions = response.data;
          } else if (response.data?.prescriptions && Array.isArray(response.data.prescriptions)) {
            prescriptions = response.data.prescriptions;
          } else if (response.data?.data && Array.isArray(response.data.data)) {
            prescriptions = response.data.data;
          }
          
          console.log('📊 Extracted prescriptions:', prescriptions);
          
          if (prescriptions.length > 0) {
            setPatientHistory(prescriptions);
            setVisitType('followup');
            
            toast({
              title: 'Follow-up Patient',
              description: `Patient has ${prescriptions.length} previous prescription(s)`,
            });
            
            console.log('✅ Set visitType to followup');
          } else {
            setVisitType('new');
            console.log('✅ Set visitType to new (no previous prescriptions found)');
          }
        } else {
          console.log('❌ API returned success: false');
          setVisitType('new');
        }
      } catch (error) {
        console.error('❌ Error loading patient history:', error);
        setVisitType('new');
      } finally {
        setLoadingHistory(false);
      }
    };

    loadPatientHistory();
  }, [finalPatient?.uhid, toast]);

  // Fallback data functions
  const getFallbackMedicines = () => [
    "T Acinil SP", "T Topfid DSR", "T Esomet DSR", "T Acinil T",
    "T Etozit T", "T Acinil MR", "T Cyser Q", "T Coral Rise D",
    "T Zoynor PM", "T Zitvit Fort", "T Chymozit T", "T Tendobirt",
    "T Zerodol SP", "T Supracal 2000", "T Meganeuron Plain", "T Meganeuron NT 75",
    "T Orcerin", "T Orcerin GM", "T Zifi 200", "T Cetil 500 mg",
    "Inj Incube (Vit D 6L IU)", "T Linid 600", "T Limcee", "T Folitrex 7.5 mg",
    "T Saaz 500", "T Zoydef 6 mg", "T Lefno 10", "T Carnizit",
    "T Rutozit Plus", "Inj Dynapar AQ", "Inj Tramadol", "Normal Saline 100 ml",
    "Normal Saline 500 ml", "DNS", "RL", "Inj Zoypred 40 mg",
    "Inj Hynidase", "Inj Zifi 1.5 g", "Inj Zifi 1 g", "Inj Linid 600 mg",
    "Inj Vancomycin 500 mg", "Inj Vancomycin 1 g", "Inj Metronidazole"
  ];

  const getFallbackDiagnosis = () => [
    'ACL Tear', 'PCL Tear', 'Meniscus Injury', 'Osteoarthritis - Knee',
    'Osteoarthritis - Hip', 'Rheumatoid Arthritis', 'Gout', 'Tennis Elbow',
    'Golfers Elbow', 'Frozen Shoulder', 'Rotator Cuff Tear', 'Impingement Syndrome',
    'Cervical Spondylosis', 'Lumbar Spondylosis', 'Disc Prolapse - Cervical',
    'Disc Prolapse - Lumbar', 'Sciatica', 'Plantar Fasciitis', 'Calcaneal Spur',
    'Ankle Sprain', 'Ligament Injury', 'Fracture - Humerus', 'Fracture - Radius/Ulna',
    'Fracture - Femur', 'Fracture - Tibia/Fibula', 'Fracture - Ankle', 'Fracture - Spine',
    'Carpal Tunnel Syndrome', 'Trigger Finger', "Dupuytren's Contracture", 'Bursitis', 'Tendinitis'
  ];

  const getFallbackInvestigations = () => [
    'X-Ray - Knee AP/Lateral', 'X-Ray - Shoulder', 'X-Ray - Spine (Cervical)',
    'X-Ray - Spine (Lumbar)', 'X-Ray - Hip', 'X-Ray - Ankle', 'X-Ray - Wrist',
    'MRI - Knee', 'MRI - Shoulder', 'MRI - Spine', 'MRI - Hip', 'CT Scan',
    'DEXA Scan (Bone Density)', 'Bone Mineral Density', 'EMG/NCV',
    'Ultrasound - Soft Tissue', 'CBC', 'ESR', 'CRP', 'RA Factor', 'Anti CCP',
    'Uric Acid', 'Vitamin D3', 'Vitamin B12', 'Calcium', 'ALP', 'PTH'
  ];

  const toDateInputValue = (value?: unknown) => {
    if (!value) return '';
    const d = typeof value === 'string' || typeof value === 'number' ? new Date(value) : (value as Date);
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  };

  useEffect(() => {
    if (!existingRx) return;

    setVitals({
      bp: existingRx.vitals?.bp ?? '',
      pulse: existingRx.vitals?.pulse != null ? String(existingRx.vitals.pulse) : '',
      temp: existingRx.vitals?.temp != null ? String(existingRx.vitals.temp) : '',
    });
    setSymptoms(existingRx.symptoms ?? '');
    setDiagnosis(existingRx.diagnosis ?? []);
    setSelectedInvestigations(existingRx.investigations ?? []);
    setMedicines(existingRx.medicines ?? []);
    setFollowUpDate(toDateInputValue(existingRx.followUpDate));
    setInstructions(existingRx.instructions ?? '');
    setFees(existingRx.fees != null ? String(existingRx.fees) : '');
  }, [existingRx?.id]);

  // ✅ LOADING STATES
  if (loadingMasterData || (loadingPatient && !finalPatient)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            {loadingMasterData ? 'Loading prescription options...' : 'Loading patient data...'}
          </p>
        </div>
      </div>
    );
  }

  if (!finalPatient) {
    return (
      <div className="text-center py-12">
        <Bone className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">Patient not found</h3>
        <p className="text-muted-foreground mb-4">
          Patient ID: {resolvedPatientId || 'Not provided'}
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="neu" onClick={() => navigate('/dashboard/queue')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Queue
          </Button>
          <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
            Register Patient
          </Button>
        </div>
      </div>
    );
  }

  // 🆕 EDIT MEDICINE FUNCTIONS
  const startEdit = (medicine: Medicine) => {
    setEditingMedicineId(medicine.id);
    setEditForm({
      name: medicine.name,
      dosage: medicine.dosage,
      frequency: medicine.frequency,
      duration: medicine.duration,
      instructions: medicine.instructions
    });
  };

  const saveEdit = (medicineId: string) => {
    if (!editForm.name.trim()) {
      toast({
        title: 'Error',
        description: 'Medicine name is required',
        variant: 'destructive',
      });
      return;
    }

    setMedicines(medicines.map(med => 
      med.id === medicineId 
        ? { ...med, ...editForm }
        : med
    ));
    
    setEditingMedicineId(null);
    toast({
      title: 'Medicine Updated',
      description: editForm.name,
    });
  };

  const cancelEdit = () => {
    setEditingMedicineId(null);
  };

  const addMedicine = () => {
    if (newMedicine.name && newMedicine.frequency && newMedicine.duration) {
      setMedicines([
        ...medicines,
        { ...newMedicine, id: crypto.randomUUID() },
      ]);
      setNewMedicine({ name: '', dosage: '', frequency: '', duration: '', instructions: '' });
      toast({
        title: 'Medicine Added',
        description: newMedicine.name,
      });
    } else {
      toast({
        title: 'Error',
        description: 'Please fill medicine name, frequency and duration',
        variant: 'destructive',
      });
    }
  };

  const removeMedicine = (id: string) => {
    const medicineToRemove = medicines.find(m => m.id === id);
    setMedicines(medicines.filter((m) => m.id !== id));
    toast({
      title: 'Medicine Removed',
      description: medicineToRemove?.name || 'Medicine',
    });
  };

  const toggleDiagnosis = (item: string) => {
    setDiagnosis(
      diagnosis.includes(item)
        ? diagnosis.filter((d) => d !== item)
        : [...diagnosis, item]
    );
  };

  const toggleInvestigation = (item: string) => {
    setSelectedInvestigations(
      selectedInvestigations.includes(item)
        ? selectedInvestigations.filter((i) => i !== item)
        : [...selectedInvestigations, item]
    );
  };

  // ✅ ONE-CLICK SAVE, PRINT & COMPLETE FUNCTION
 const handleSmartSave = async () => {
  if (!finalPatient) {
    toast({
      title: 'Error',
      description: 'Patient not found',
      variant: 'destructive',
    });
    return;
  }

  setIsSaving(true);

  try {
    // Calculate fee based on visit type
    const consultationFee = fees ? parseFloat(fees) : (visitType === 'followup' ? 150 : 250);

    // Prepare prescription data
    const prescriptionData = {
      uhid: finalPatient.uhid || finalPatient.id,
      visitType: visitType,
      clinicalExamination: symptoms,
      chiefComplaints: [finalPatient.chiefComplaint || ''].filter(c => c.trim() !== ''),
      diagnosis: diagnosis.filter(d => d.trim() !== ''),
      investigations: selectedInvestigations.filter(i => i.trim() !== ''),
      medicines: medicines.map(med => ({
        name: med.name.trim(),
        dosage: (med.dosage || '').trim(),
        frequency: med.frequency || 'BD',
        duration: med.duration || '5 days',
        instructions: (med.instructions || '').trim(),
        price: 0
      })).filter(med => med.name && med.dosage),
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      followUpInstructions: instructions || '',
      consultationFee: consultationFee,
      isCompleted: true
    };

    console.log('📋 SAVING PRESCRIPTION:', prescriptionData);

    // ✅ STEP 1: SAVE PRESCRIPTION TO DATABASE
    const response = await prescriptionService.createPrescription(prescriptionData);
    
    if (response.success) {
      // Save prescription ID
      const presId = response.data?._id || response.data?.id || Date.now().toString();
      setSavedPrescriptionId(presId);

      // ✅ STEP 2: SAVE TO LOCAL STORE
      const localPayload = {
        patientId: finalPatient.id || finalPatient._id,
        patientName: finalPatient.name,
        diagnosis,
        symptoms,
        vitals: {
          bp: vitals.bp,
          pulse: vitals.pulse ? parseInt(vitals.pulse) : undefined,
          temp: vitals.temp ? parseFloat(vitals.temp) : undefined,
        },
        investigations: selectedInvestigations,
        medicines,
        followUpDate: followUpDate ? new Date(followUpDate) : undefined,
        instructions,
        fees: consultationFee,
      };

      if (existingRx) {
        updatePrescription(existingRx.id, localPayload);
      } else {
        addPrescription(localPayload);
      }

      // ✅ STEP 3: MARK PATIENT AS COMPLETED IN QUEUE
      updatePatient(finalPatient.id || finalPatient._id, { status: 'completed' });

      // ✅ STEP 4: UPDATE APPOINTMENT STATUS
      try {
        if (location.state?.appointmentId) {
          await appointmentService.updateStatus(location.state.appointmentId, 'completed');
          console.log('✅ Appointment status updated to completed');
        } else {
          const appointments = await appointmentService.getAllTodayAppointments();
          if (appointments.success && appointments.data) {
            const todayAppointment = appointments.data.find(
              (app: any) => 
                app.patientId === finalPatient.id || 
                app.patientId?._id === finalPatient.id ||
                app.uhid === finalPatient.uhid
            );
            
            if (todayAppointment?._id) {
              await appointmentService.updateStatus(todayAppointment._id, 'completed');
              console.log('✅ Appointment found and marked completed');
            }
          }
        }
      } catch (appointmentError) {
        console.warn('⚠️ Could not update appointment status:', appointmentError);
      }

      // ✅ STEP 5: SHOW SUCCESS TOAST
      toast({
        title: (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="font-bold">✅ Prescription Saved & Patient Completed!</span>
          </div>
        ),
        description: (
          <div className="space-y-3 mt-2">
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <p className="font-medium text-green-800">
                <strong>{finalPatient.name}</strong> - {visitType === 'followup' ? 'Follow-up' : 'New'} Visit
              </p>
              <div className="flex gap-3 text-sm text-green-600 mt-1">
                <span>📋 {medicines.length} Medicines</span>
                <span>🩺 {diagnosis.length} Diagnosis</span>
                <span>💰 ₹{consultationFee}</span>
                <span className="bg-green-100 px-2 py-1 rounded">✅ QUEUE: COMPLETED</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  handlePrint('prescription');
                  setTimeout(() => {
                    navigate('/dashboard/queue');
                  }, 1000);
                }}
                className="w-full"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print & Back to Queue
              </Button>
              
              <Button
                size="sm"
                variant="hero"
                onClick={() => {
                  handlePrint('prescription');
                  setTimeout(() => {
                    navigate('/dashboard/prescriptions');
                  }, 1000);
                }}
                className="w-full"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print & View Prescriptions
              </Button>
            </div>
          </div>
        ),
        duration: 8000,
      });

      // ✅ STEP 6: AUTO-PRINT
      setTimeout(() => {
        handlePrint('prescription');
      }, 1000);

      // ✅ STEP 7: AUTO-NAVIGATE TO QUEUE
      setTimeout(() => {
        navigate('/dashboard/queue');
      }, 5000);

    } else {
      throw new Error(response.message || 'Failed to save prescription');
    }

  } catch (error: any) {
    console.error('❌ SAVE ERROR:', error);
    
    // Fallback: Save locally
    const consultationFee = fees ? parseFloat(fees) : (visitType === 'followup' ? 150 : 250);
    const localPayload = {
      patientId: finalPatient.id || finalPatient._id,
      patientName: finalPatient.name,
      diagnosis,
      symptoms,
      vitals: {
        bp: vitals.bp,
        pulse: vitals.pulse ? parseInt(vitals.pulse) : undefined,
        temp: vitals.temp ? parseFloat(vitals.temp) : undefined,
      },
      investigations: selectedInvestigations,
      medicines,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      instructions,
      fees: consultationFee,
    };

    if (existingRx) {
      updatePrescription(existingRx.id, localPayload);
    } else {
      addPrescription(localPayload);
    }

    updatePatient(finalPatient.id || finalPatient._id, { status: 'completed' });

    // Error toast
    toast({
      title: '⚠️ Prescription Saved Locally',
      description: (
        <div className="space-y-2">
          <p>Saved locally due to API error. Patient marked as completed.</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePrint('prescription')}
            className="mt-2"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print Now
          </Button>
        </div>
      ),
      variant: 'default',
      duration: 5000,
    });

  } finally {
    setIsSaving(false);
  }
};

  // ✅ PRINT FUNCTION
// const handlePrint = (type: 'prescription' | 'consultation') => {
//   const printContent = document.getElementById('print-area');
//   if (!printContent) return;

//   const printWindow = window.open('', '_blank');
//   if (!printWindow) {
//     toast({
//       title: 'Print Failed',
//       description: 'Please allow popups for printing',
//       variant: 'destructive',
//     });
//     return;
//   }

//   const styles = `
//     <style>
//       * { margin: 0; padding: 0; box-sizing: border-box; }
//       body { font-family: Arial, sans-serif; padding: 20px; font-size: 12px; line-height: 1.4; }
      
//       /* Header Styles */
//       .header { text-align: center; border-bottom: 2px solid #1E3A8A; padding-bottom: 10px; margin-bottom: 15px; }
//       .doctor-info { text-align: center; margin: 10px 0 15px 0; line-height: 1.5; }
//       .doctor-name { font-size: 18px; font-weight: bold; color: #1E3A8A; }
//       .doctor-qualification { font-size: 14px; color: #1E3A8A; font-weight: 600; margin: 3px 0; }
//       .doctor-experience { font-size: 12px; color: #555; margin: 2px 0; }
//       .doctor-mobile { font-size: 12px; color: #555; margin-top: 3px; }
      
//       .clinic-name { font-size: 22px; font-weight: bold; color: #1E3A8A; margin-bottom: 5px; }
//       .clinic-subtitle { color: #666; font-size: 13px; }
//       .contact-info { font-size: 11px; color: #888; margin-top: 5px; }
      
//       /* Patient Info Styles */
//       .patient-info { display: flex; justify-content: space-between; margin-bottom: 15px; padding: 10px; background: #f5f5f5; border-radius: 8px; }
//       .patient-section { margin-bottom: 12px; }
//       .patient-section-title { font-weight: bold; color: #1E3A8A; border-bottom: 1px solid #ddd; padding-bottom: 3px; margin-bottom: 5px; font-size: 12px; }
//       .patient-section-content { font-size: 11px; color: #333; }
      
//       /* General Styles */
//       .section { margin-bottom: 15px; page-break-inside: avoid; }
//       .section-title { font-weight: bold; color: #1E3A8A; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 8px; font-size: 13px; }
//       .section-content { font-size: 11px; color: #333; }
      
//       /* Table Styles */
//       table { width: 100%; border-collapse: collapse; margin-top: 10px; page-break-inside: avoid; }
//       th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; font-size: 11px; }
//       th { background: #1E3A8A; color: white; font-weight: bold; }
      
//       /* Rx Symbol */
//       .rx-symbol { font-size: 20px; color: #1E3A8A; margin-right: 10px; }
      
//       /* Footer Styles */
//       .footer { margin-top: 25px; text-align: right; border-top: 1px solid #ddd; padding-top: 15px; page-break-inside: avoid; }
//       .signature { margin-top: 40px; }
//       .signature-line { border-top: 1px solid #000; width: 200px; margin: 5px 0; }
//       .visit-type { display: inline-block; padding: 2px 8px; background: #10b981; color: white; border-radius: 4px; font-size: 10px; margin-left: 10px; }
      
//       /* Print Specific */
//       @media print { 
//         body { print-color-adjust: exact; -webkit-print-color-adjust: exact; margin: 0; padding: 15px; }
//         .no-print { display: none !important; }
//         .section { page-break-inside: avoid; }
//         table { page-break-inside: avoid; }
//       }
      
//       @page { margin: 0.5cm; }
//     </style>
//   `;

//   const medicineRows = medicines.map((med, i) => `
//     <tr>
//       <td style="text-align: center; width: 5%;">${i + 1}</td>
//       <td style="width: 35%;"><strong>${med.name}</strong></td>
//       <td style="width: 15%;">${med.dosage || '-'}</td>
//       <td style="width: 15%;">${med.frequency}</td>
//       <td style="width: 15%;">${med.duration}</td>
//       <td style="width: 15%;">${med.instructions || '-'}</td>
//     </tr>
//   `).join('');

//   // Get medical history and allergies from patient
//   const getMedicalHistory = () => {
//     if (!finalPatient.medicalHistory) return 'None';
    
//     if (Array.isArray(finalPatient.medicalHistory)) {
//       return finalPatient.medicalHistory.join(', ');
//     } else if (typeof finalPatient.medicalHistory === 'string') {
//       return finalPatient.medicalHistory.split(',').map(h => h.trim()).filter(h => h).join(', ');
//     }
//     return String(finalPatient.medicalHistory || 'None');
//   };

//   const getAllergies = () => {
//     if (!finalPatient.allergies) return 'None';
    
//     if (Array.isArray(finalPatient.allergies)) {
//       return finalPatient.allergies.join(', ');
//     } else if (typeof finalPatient.allergies === 'string') {
//       return finalPatient.allergies.split(',').map(a => a.trim()).filter(a => a).join(', ');
//     }
//     return String(finalPatient.allergies || 'None');
//   };

//   // ✅ INVESTIGATIONS SECTION FOR PRINT
//   const getInvestigationsSection = () => {
//     if (!selectedInvestigations || selectedInvestigations.length === 0) return '';
    
//     return `
//       <div class="section">
//         <div class="section-title">🩺 Investigations Advised</div>
//         <div class="section-content">
//           <ul style="margin: 5px 0; padding-left: 15px;">
//             ${selectedInvestigations.map(inv => `<li>${inv}</li>`).join('')}
//           </ul>
//         </div>
//       </div>
//     `;
//   };

//   const consultationSection = type === 'consultation' ? `
//     <div class="patient-section">
//       <div class="patient-section-title">Chief Complaint</div>
//       <div class="patient-section-content">${finalPatient.chiefComplaint || 'N/A'}</div>
//     </div>
    
//     <div class="patient-section">
//       <div class="patient-section-title">Medical History</div>
//       <div class="patient-section-content">${getMedicalHistory()}</div>
//     </div>
    
//     <div class="patient-section">
//       <div class="patient-section-title">Allergies</div>
//       <div class="patient-section-content">${getAllergies()}</div>
//     </div>
    
//     <div class="section">
//       <div class="section-title">Clinical Examination</div>
//       <div class="section-content">${symptoms || 'N/A'}</div>
//       <p><strong>Vitals:</strong> BP: ${vitals.bp || '-'} | Pulse: ${vitals.pulse || '-'} | Temp: ${vitals.temp || '-'}°F</p>
//     </div>
    
//     ${diagnosis.length > 0 ? `
//       <div class="section">
//         <div class="section-title">📋 Diagnosis</div>
//         <div class="section-content">${diagnosis.join(', ')}</div>
//       </div>
//     ` : ''}
    
//     ${getInvestigationsSection()}
//   ` : `
//     <div class="patient-section">
//       <div class="patient-section-title">Chief Complaint</div>
//       <div class="patient-section-content">${finalPatient.chiefComplaint || 'N/A'}</div>
//     </div>
    
//     <div class="patient-section">
//       <div class="patient-section-title">Medical History</div>
//       <div class="patient-section-content">${getMedicalHistory()}</div>
//     </div>
    
//     <div class="patient-section">
//       <div class="patient-section-title">Allergies</div>
//       <div class="patient-section-content">${getAllergies()}</div>
//     </div>
    
//     ${getInvestigationsSection()}
//   `;

//   const html = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <title>Prescription - ${finalPatient.name}</title>
//       ${styles}
//     </head>
//     <body>
//       <!-- Header with Doctor Info -->
//       <div class="header">
//         <div class="clinic-name">🦴 OrthoClinic</div>
//         <div class="clinic-subtitle">Orthopedic & Joint Care Center</div>
        
//         <div class="doctor-info">
//           <div class="doctor-name">Dr. Ashish Kumar Singh</div>
//           <div class="doctor-qualification">M.S. (Ortho)</div>
//           <div class="doctor-experience">EX. Assit Professor. SAMC & PGI(Indore)</div>
//           <div class="doctor-experience">CMCH(Bhopal)</div>
//           <div class="doctor-mobile">Mob: 8454804064</div>
//         </div>
        
//         <div class="contact-info">
//           Address: Your Clinic Address Here | Email: email@example.com
//         </div>
//       </div>
      
//       <!-- Patient Information with UHID -->
//       <div class="patient-info">
//         <div style="flex: 2;">
//           <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
//             <strong>${finalPatient.name}</strong> 
//             <span class="visit-type">${visitType === 'followup' ? 'Follow-up' : 'New'} Visit</span>
//           </div>
//           ${finalPatient.uhid ? `<div style="margin-bottom: 3px;"><strong>UHID:</strong> ${finalPatient.uhid}</div>` : ''}
//           ${finalPatient.age ? `${finalPatient.age} years` : ''} | ${finalPatient.gender || finalPatient.sex || ''}<br/>
//           📞 ${finalPatient.phone || finalPatient.mobile || 'N/A'} 
//           ${finalPatient.address ? `<br/>🏠 ${finalPatient.address}` : ''}
//         </div>
//         <div style="flex: 1; text-align: right;">
//           <strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}<br/>
//           <strong>Time:</strong> ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}<br/>
//           ${finalPatient.bmi ? `<strong>BMI:</strong> ${finalPatient.bmi}` : ''}
//         </div>
//       </div>
      
//       <!-- Patient Medical Details -->
//       <div class="patient-details" style="display: flex; gap: 15px; margin-bottom: 15px;">
//         <div style="flex: 1;">
//           ${consultationSection}
//         </div>
//       </div>
      
//       <!-- Medications Section -->
//       ${medicines.length > 0 ? `
//         <div class="section">
//           <div class="section-title"><span class="rx-symbol">℞</span> Medications</div>
//           <table>
//             <thead>
//               <tr>
//                 <th style="width: 5%;">#</th>
//                 <th style="width: 35%;">Medicine</th>
//                 <th style="width: 15%;">Dosage</th>
//                 <th style="width: 15%;">Frequency</th>
//                 <th style="width: 15%;">Duration</th>
//                 <th style="width: 15%;">Instructions</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${medicineRows}
//             </tbody>
//           </table>
//         </div>
//       ` : ''}
      
//       <!-- Special Instructions -->
//       ${instructions ? `
//         <div class="section">
//           <div class="section-title">📝 Special Instructions</div>
//           <div class="section-content">${instructions}</div>
//         </div>
//       ` : ''}
      
//       <!-- Follow-up -->
//       ${followUpDate ? `
//         <div class="section">
//           <div class="section-title">📅 Follow-up</div>
//           <div class="section-content">
//             <strong>Next Appointment Date:</strong> ${new Date(followUpDate).toLocaleDateString('en-IN')}<br/>
//             <strong>Note:</strong> Please bring all reports on next visit
//           </div>
//         </div>
//       ` : ''}
      
//       <!-- Footer with Fee and Signature -->
//       <div class="footer">
//         ${fees ? `
//           <div style="margin-bottom: 10px; text-align: left;">
//             <strong>Consultation Fee (${visitType === 'followup' ? 'Follow-up' : 'New'}):</strong> ₹${fees}
//           </div>
//         ` : ''}
        
//         <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px;">
//           <div style="text-align: left; font-size: 10px; color: #666;">
//             <div>Note: This is a computer generated prescription</div>
//             <div>Valid with doctor's signature only</div>
//             <div style="margin-top: 5px; font-size: 9px; color: #999;">
//               ${finalPatient.uhid ? `<div><strong>UHID:</strong> ${finalPatient.uhid}</div>` : ''}
//               <div>Prescription ID: ${savedPrescriptionId || 'LOCAL'} | Saved: ${new Date().toLocaleString('en-IN')}</div>
//             </div>
//           </div>
          
//           <div class="signature" style="text-align: center;">
//             <div class="signature-line"></div>
//             <div style="margin-top: 5px;"><strong>Dr. Ashish Kumar Singh</strong></div>
//             <div style="font-size: 10px; color: #666;">M.S. (Ortho)</div>
//           </div>
//         </div>
//       </div>
//     </body>
//     </html>
//   `;

//   printWindow.document.write(html);
//   printWindow.document.close();
//   printWindow.focus();
//   setTimeout(() => {
//     printWindow.print();
//     printWindow.close();
//   }, 300);
// };


// ✅ PRINT FUNCTION - OPTIMIZED FOR LETTERPAD
const handlePrint = (type: 'prescription' | 'consultation') => {
  const printContent = document.getElementById('print-area');
  if (!printContent) return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    toast({
      title: 'Print Failed',
      description: 'Please allow popups for printing',
      variant: 'destructive',
    });
    return;
  }

  const styles = `
    <style>
      /* RESET & BASE */
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { 
        font-family: 'Arial', sans-serif; 
        padding: 0; 
        margin: 0; 
        font-size: 11px; 
        line-height: 1.3; 
        color: #000;
      }
      
      /* PAGE LAYOUT FOR LETTERPAD */
      .container {
        max-width: 800px;
        margin: 0 auto;
        padding: 5px;
      }
      
      /* HEADER - BLANK FOR LETTERPAD */
      .header-section {
        text-align: center;
        margin-bottom: 15px;
        min-height: 120px; /* Letterpad space */
        border-bottom: 2px solid #000;
        padding-bottom: 10px;
      }
      
      .doctor-details {
        margin-top: 20px;
        text-align: center;
        font-size: 12px;
        font-weight: bold;
      }
      
      /* PATIENT INFO - COMPACT */
      .patient-info {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12px;
        padding: 8px;
        background: #f8f8f8;
        border: 1px solid #ddd;
        border-radius: 4px;
        page-break-inside: avoid;
      }
      
      .patient-left {
        flex: 2;
      }
      
      .patient-right {
        flex: 1;
        text-align: right;
      }
      
      .patient-name {
        font-size: 14px;
        font-weight: bold;
        margin-bottom: 2px;
      }
      
      .patient-details {
        font-size: 11px;
        color: #555;
        margin-bottom: 2px;
      }
      
      .uhid {
        font-weight: bold;
        color: #000;
        margin-top: 3px;
      }
      
      /* SECTION STYLES */
      .section {
        margin-bottom: 10px;
        page-break-inside: avoid;
        padding: 5px 0;
      }
      
      .section-title {
        font-size: 12px;
        font-weight: bold;
        color: #000;
        border-bottom: 1px solid #000;
        padding-bottom: 2px;
        margin-bottom: 5px;
        page-break-inside: avoid;
      }
      
      .section-content {
        font-size: 11px;
        padding-left: 5px;
      }
      
      /* MEDICINE TABLE - COMPACT */
      .medicine-table {
        width: 100%;
        border-collapse: collapse;
        margin: 5px 0;
        font-size: 10px;
        page-break-inside: avoid;
      }
      
      .medicine-table th {
        background: #eee;
        border: 1px solid #ccc;
        padding: 4px 6px;
        text-align: left;
        font-weight: bold;
      }
      
      .medicine-table td {
        border: 1px solid #ccc;
        padding: 4px 6px;
        vertical-align: top;
      }
      
      .medicine-table tr:nth-child(even) {
        background: #f9f9f9;
      }
      
      /* COMPACT LISTS */
      .compact-list {
        margin: 3px 0;
        padding-left: 15px;
      }
      
      .compact-list li {
        margin-bottom: 2px;
      }
      
      /* FOOTER & SIGNATURE */
      .footer-section {
        margin-top: 15px;
        padding-top: 10px;
        border-top: 1px solid #000;
        page-break-before: avoid;
      }
      
      .signature-area {
        float: right;
        text-align: center;
        margin-top: 20px;
      }
      
      .signature-line {
        width: 180px;
        border-top: 1px solid #000;
        margin: 5px 0;
      }
      
      .fee-info {
        float: left;
        margin-top: 20px;
        font-size: 11px;
      }
      
      .clearfix {
        clear: both;
      }
      
      /* PRINT OPTIMIZATIONS */
      @media print {
        body { 
          print-color-adjust: exact; 
          -webkit-print-color-adjust: exact;
          margin: 0;
          padding: 0;
          font-size: 11px;
        }
        
        .container {
          max-width: 100%;
          padding: 5px 10px;
        }
        
        .no-print { display: none !important; }
        
        .section, table, .patient-info { 
          page-break-inside: avoid !important;
        }
        
        @page {
          margin: 0.8cm; /* Reduced margins */
          size: A4;
        }
        
        /* Force single page */
        html, body {
          height: 99%;
          overflow: hidden;
        }
      }
      
      /* VISIT TYPE BADGE */
      .visit-badge {
        display: inline-block;
        background: #000;
        color: white;
        padding: 1px 6px;
        border-radius: 3px;
        font-size: 9px;
        margin-left: 8px;
        vertical-align: middle;
      }
    </style>
  `;

  // Medicine table rows
  const medicineRows = medicines.map((med, i) => `
    <tr>
      <td style="width: 5%; text-align: center;">${i + 1}</td>
      <td style="width: 30%;"><strong>${med.name}</strong></td>
      <td style="width: 15%;">${med.dosage || '-'}</td>
      <td style="width: 15%;">${med.frequency}</td>
      <td style="width: 15%;">${med.duration}</td>
      <td style="width: 20%;">${med.instructions || '-'}</td>
    </tr>
  `).join('');

  // Helper functions for patient data
  const getMedicalHistory = () => {
    if (!finalPatient.medicalHistory) return 'None';
    if (Array.isArray(finalPatient.medicalHistory)) {
      return finalPatient.medicalHistory.join(', ');
    }
    return String(finalPatient.medicalHistory || 'None');
  };

  const getAllergies = () => {
    if (!finalPatient.allergies) return 'None';
    if (Array.isArray(finalPatient.allergies)) {
      return finalPatient.allergies.join(', ');
    }
    return String(finalPatient.allergies || 'None');
  };

  // Investigations section
  const getInvestigationsSection = () => {
    if (!selectedInvestigations || selectedInvestigations.length === 0) return '';
    
    return `
      <div class="section">
        <div class="section-title">Investigations Advised</div>
        <div class="section-content">
          <ul class="compact-list">
            ${selectedInvestigations.map(inv => `<li>${inv}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  };

  // Clinical examination section
  const getClinicalExamination = () => {
    if (!symptoms.trim()) return '';
    
    return `
      <div class="section">
        <div class="section-title">Clinical Examination</div>
        <div class="section-content">
          <p>${symptoms}</p>
          <p><strong>Vitals:</strong> BP: ${vitals.bp || '-'} | Pulse: ${vitals.pulse || '-'} | Temp: ${vitals.temp || '-'}°F</p>
        </div>
      </div>
    `;
  };

  // Diagnosis section
  const getDiagnosisSection = () => {
    if (diagnosis.length === 0) return '';
    
    return `
      <div class="section">
        <div class="section-title">Diagnosis</div>
        <div class="section-content">
          ${diagnosis.join(', ')}
        </div>
      </div>
    `;
  };

  // HTML Content
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Prescription - ${finalPatient.name}</title>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      ${styles}
    </head>
    <body>
      <div class="container">
        <!-- BLANK HEADER FOR LETTERPAD -->
        <div class="header-section">
          <!-- Empty space for letterpad header -->
          <div style="height: 100px;"></div>
          <div class="doctor-details">
            Dr. Ashish Kumar Singh | M.S. (Ortho)
          </div>
        </div>
        
        <!-- PATIENT INFORMATION -->
        <div class="patient-info">
          <div class="patient-left">
            <div class="patient-name">
              ${finalPatient.name}
              <span class="visit-badge">${visitType === 'followup' ? 'Follow-up' : 'New'}</span>
            </div>
            <div class="patient-details">
              ${finalPatient.age || ''} ${finalPatient.age ? 'years' : ''} 
              ${finalPatient.gender || finalPatient.sex ? '• ' + (finalPatient.gender || finalPatient.sex) : ''}
              ${finalPatient.phone || finalPatient.mobile ? '• 📞 ' + (finalPatient.phone || finalPatient.mobile) : ''}
            </div>
            ${finalPatient.address ? `
              <div class="patient-details">🏠 ${finalPatient.address}</div>
            ` : ''}
            ${finalPatient.uhid ? `
              <div class="uhid">UHID: ${finalPatient.uhid}</div>
            ` : ''}
          </div>
          
          <div class="patient-right">
            <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
            <div><strong>Time:</strong> ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
            ${finalPatient.bmi ? `
              <div><strong>BMI:</strong> ${finalPatient.bmi}</div>
            ` : ''}
          </div>
        </div>
        
        <!-- CHIEF COMPLAINT -->
        ${finalPatient.chiefComplaint ? `
          <div class="section">
            <div class="section-title">Chief Complaint</div>
            <div class="section-content">${finalPatient.chiefComplaint}</div>
          </div>
        ` : ''}
        
        <!-- MEDICAL HISTORY -->
        <div class="section">
          <div class="section-title">Medical History & Allergies</div>
          <div class="section-content">
            <p><strong>Medical History:</strong> ${getMedicalHistory()}</p>
            <p><strong>Allergies:</strong> ${getAllergies()}</p>
          </div>
        </div>
        
        <!-- CLINICAL EXAMINATION -->
        ${getClinicalExamination()}
        
        <!-- DIAGNOSIS -->
        ${getDiagnosisSection()}
        
        <!-- INVESTIGATIONS -->
        ${getInvestigationsSection()}
        
        <!-- MEDICATIONS -->
        ${medicines.length > 0 ? `
          <div class="section">
            <div class="section-title">Prescription</div>
            <div class="section-content">
              <table class="medicine-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Instructions</th>
                  </tr>
                </thead>
                <tbody>
                  ${medicineRows}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
        
        <!-- SPECIAL INSTRUCTIONS -->
        ${instructions.trim() ? `
          <div class="section">
            <div class="section-title">Special Instructions</div>
            <div class="section-content">
              <p>${instructions}</p>
            </div>
          </div>
        ` : ''}
        
        <!-- FOLLOW-UP -->
        ${followUpDate ? `
          <div class="section">
            <div class="section-title">Follow-up</div>
            <div class="section-content">
              <p><strong>Next Appointment:</strong> ${new Date(followUpDate).toLocaleDateString('en-IN')}</p>
            </div>
          </div>
        ` : ''}
        
        <!-- FOOTER WITH FEE AND SIGNATURE -->
        <div class="footer-section">
          <div class="fee-info">
            ${fees ? `<p><strong>Consultation Fee:</strong> ₹${fees}</p>` : ''}
            <p style="font-size: 10px; color: #666;">
              Prescription ID: ${savedPrescriptionId || 'LOCAL'}<br>
              Generated: ${new Date().toLocaleString('en-IN')}
            </p>
          </div>
          
          <div class="signature-area">
            <div class="signature-line"></div>
            <div style="margin-top: 2px;">
              <strong>Dr. Ashish Kumar Singh</strong><br>
              <span style="font-size: 10px;">M.S. (Ortho)</span>
            </div>
          </div>
          
          <div class="clearfix"></div>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  
  // Delay print for better rendering
  setTimeout(() => {
    printWindow.print();
    setTimeout(() => {
      printWindow.close();
    }, 500);
  }, 300);
};

  return (
    <div className="space-y-6" id="print-area" ref={printRef}>
      {/* Header */}
      <div className="flex items-center gap-4 no-print">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Bone className="w-6 h-6 text-primary" />
            Orthopedic Prescription
          </h1>
          <p className="text-muted-foreground">for {finalPatient.name}</p>
          <p className="text-xs text-green-600">
            {location.state?.fromQueue ? 'Loaded from queue' : 'Loaded from store'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="neu" onClick={() => handlePrint('prescription')}>
            <Printer className="w-4 h-4 mr-2" />
            Print Rx
          </Button>
          <Button variant="secondary" onClick={() => handlePrint('consultation')}>
            <FileDown className="w-4 h-4 mr-2" />
            Full Report
          </Button>
          <Button 
            variant="hero" 
            onClick={handleSmartSave} 
            disabled={isSaving}
            className="relative"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Save, Print & Complete
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 🔥 PROGRESS INDICATOR - ADDED */}
      <SimpleProgress 
        symptoms={symptoms}
        diagnosis={diagnosis}
        medicines={medicines}
        fees={fees}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left - Patient Info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Patient Card */}
          <Card className="bg-card shadow-neu-md border-0 overflow-hidden">
            <div className="gradient-primary p-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
                  <Bone className="w-8 h-8 text-primary-foreground" />
                </div>
                <div className="text-primary-foreground">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold">{finalPatient.name}</h2>
                    {visitType === 'followup' && (
                      <Badge className="bg-green-500 hover:bg-green-600">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Follow-up
                      </Badge>
                    )}
                  </div>
                  <p className="text-primary-foreground/80">
                    {finalPatient.age} years • {finalPatient.gender || finalPatient.sex}
                  </p>
                </div>
              </div>
            </div>
           <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{finalPatient.phone}</span>
              </div>
              {finalPatient.address && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{finalPatient.address}</span>
                </div>
              )}
              <div className="pt-2 border-t border-border">
                <p className="text-sm text-muted-foreground">Chief Complaint</p>
                <p className="font-medium">{finalPatient.chiefComplaint}</p>
              </div>
              
              {finalPatient.medicalHistory && (() => {
                const historyArray = Array.isArray(finalPatient.medicalHistory) 
                  ? finalPatient.medicalHistory 
                  : typeof finalPatient.medicalHistory === 'string'
                  ? finalPatient.medicalHistory.split(',').map(h => h.trim()).filter(h => h)
                  : [];
                
                return historyArray.length > 0 && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-sm text-muted-foreground mb-2">Medical History</p>
                    <div className="flex flex-wrap gap-1">
                      {historyArray.map((h, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {h}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })()}
              
              {finalPatient.allergies && (() => {
                const allergiesArray = Array.isArray(finalPatient.allergies) 
                  ? finalPatient.allergies 
                  : typeof finalPatient.allergies === 'string'
                  ? finalPatient.allergies.split(',').map(a => a.trim()).filter(a => a)
                  : [];
                
                return allergiesArray.length > 0 && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-sm text-muted-foreground mb-2">Allergies</p>
                    <div className="flex flex-wrap gap-1">
                      {allergiesArray.map((a, index) => (
                        <Badge key={index} variant="destructive" className="text-xs">
                          {a}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })()}
              
              {finalPatient.bmi && (
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">BMI</span>
                  <Badge variant="outline">{finalPatient.bmi}</Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Visit Type Selector */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                Visit Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup 
                value={visitType} 
                onValueChange={(value) => setVisitType(value as 'new' | 'followup')}
                className="flex gap-2"
              >
                <div className="flex-1">
                  <RadioGroupItem value="new" id="new-visit" className="peer sr-only" />
                  <Label
                    htmlFor="new-visit"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-secondary p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center mb-2">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="font-medium">New Visit</span>
                    <span className="text-xs text-muted-foreground text-center">First time consultation</span>
                  </Label>
                </div>
                <div className="flex-1">
                  <RadioGroupItem value="followup" id="followup-visit" className="peer sr-only" />
                  <Label
                    htmlFor="followup-visit"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-secondary p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success [&:has([data-state=checked])]:border-success cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full gradient-success flex items-center justify-center mb-2">
                      <History className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="font-medium">Follow-up</span>
                    <span className="text-xs text-muted-foreground text-center">Returning patient</span>
                  </Label>
                </div>
              </RadioGroup>
              
              {visitType === 'followup' && patientHistory.length > 0 && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <History className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">Previous Visits: {patientHistory.length}</span>
                  </div>
                  <p className="text-xs text-green-700">
                    Last visit: {new Date(patientHistory[0]?.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vitals */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="w-4 h-4 text-destructive" />
                Vitals
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">BP</Label>
                <Input
                  placeholder="120/80"
                  value={vitals.bp}
                  onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                  className="h-9 bg-secondary border-0 shadow-neu-inset rounded-lg text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Pulse</Label>
                <Input
                  placeholder="72"
                  value={vitals.pulse}
                  onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                  className="h-9 bg-secondary border-0 shadow-neu-inset rounded-lg text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Temp °F</Label>
                <Input
                  placeholder="98.6"
                  value={vitals.temp}
                  onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                  className="h-9 bg-secondary border-0 shadow-neu-inset rounded-lg text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right - Prescription Builder */}
        <div className="lg:col-span-3 space-y-4">
          <Accordion type="multiple" defaultValue={['examination', 'diagnosis', 'medicines']} className="space-y-4">
            {/* Examination */}
            <AccordionItem value="examination" className="bg-card shadow-neu-md border-0 rounded-xl overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-primary" />
                  <span className="font-semibold">Clinical Examination</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <Textarea
                  placeholder="ROM assessment, tenderness, swelling, deformity, special tests (Lachman, McMurray, etc.)..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="min-h-24 bg-secondary border-0 shadow-neu-inset rounded-xl"
                />
              </AccordionContent>
            </AccordionItem>

            {/* Diagnosis */}
            <AccordionItem value="diagnosis" className="bg-card shadow-neu-md border-0 rounded-xl overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-success" />
                  <span className="font-semibold">Diagnosis</span>
                  {diagnosis.length > 0 && (
                    <Badge className="ml-2">{diagnosis.length}</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto">
                  {orthopedicDiagnosis.map((item) => (
                    <Badge
                      key={item}
                      variant={diagnosis.includes(item) ? 'default' : 'outline'}
                      className={`cursor-pointer py-1.5 px-3 transition-all ${
                        diagnosis.includes(item) ? 'gradient-success text-primary-foreground' : 'hover:bg-secondary'
                      }`}
                      onClick={() => toggleDiagnosis(item)}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
                
                {/* 🔥 QUICK DIAGNOSIS BUTTONS - ADDED */}
                <QuickDiagnosisButtons 
                  diagnosis={diagnosis}
                  setDiagnosis={setDiagnosis}
                />
              </AccordionContent>
            </AccordionItem>

            {/* Investigations */}
            <AccordionItem value="investigations" className="bg-card shadow-neu-md border-0 rounded-xl overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2">
                  <TestTube className="w-4 h-4 text-warning" />
                  <span className="font-semibold">Investigations</span>
                  {selectedInvestigations.length > 0 && (
                    <Badge className="ml-2">{selectedInvestigations.length}</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                  {orthopedicInvestigations.map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2 p-2 rounded-lg bg-secondary cursor-pointer hover:bg-secondary/80"
                    >
                      <Checkbox
                        checked={selectedInvestigations.includes(item)}
                        onCheckedChange={() => toggleInvestigation(item)}
                      />
                      <span className="text-sm">{item}</span>
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Medicines */}
            <AccordionItem value="medicines" className="bg-card shadow-neu-md border-0 rounded-xl overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4 text-primary" />
                  <span className="font-semibold">Medications</span>
                  {medicines.length > 0 && (
                    <Badge className="ml-2">{medicines.length}</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 space-y-4">
                {medicines.length > 0 && (
                  <div className="space-y-2">
                    {medicines.map((med, index) => (
                      <div key={med.id} className="p-3 rounded-xl bg-secondary">
                        {editingMedicineId === med.id ? (
                          // 🎯 EDIT MODE
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                className="font-bold text-sm"
                              />
                              <div className="flex gap-1">
                                <Button 
                                  size="sm" 
                                  onClick={() => saveEdit(med.id)}
                                  className="h-8 w-8"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={cancelEdit}
                                  className="h-8 w-8"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                placeholder="Dosage"
                                value={editForm.dosage}
                                onChange={(e) => setEditForm({...editForm, dosage: e.target.value})}
                                className="h-8 text-sm"
                              />
                              <Select 
                                value={editForm.frequency} 
                                onValueChange={(value) => setEditForm({...editForm, frequency: value})}
                              >
                                <SelectTrigger className="h-8 text-sm">
                                  <SelectValue placeholder="Frequency" />
                                </SelectTrigger>
                                <SelectContent>
                                  {frequencyOptions.map((freq) => (
                                    <SelectItem key={freq} value={freq}>
                                      {freq}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Select 
                                value={editForm.duration} 
                                onValueChange={(value) => setEditForm({...editForm, duration: value})}
                              >
                                <SelectTrigger className="h-8 text-sm">
                                  <SelectValue placeholder="Duration" />
                                </SelectTrigger>
                                <SelectContent>
                                  {durationOptions.map((dur) => (
                                    <SelectItem key={dur} value={dur}>
                                      {dur}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Input
                                placeholder="Instructions"
                                value={editForm.instructions}
                                onChange={(e) => setEditForm({...editForm, instructions: e.target.value})}
                                className="h-8 text-sm"
                              />
                            </div>
                          </div>
                        ) : (
                          // 🎯 VIEW MODE
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full gradient-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                              {index + 1}
                            </span>
                            <div 
                              className="flex-1 min-w-0 cursor-pointer"
                              onDoubleClick={() => startEdit(med)}
                            >
                              <p className="font-medium text-sm">{med.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {med.dosage} • {med.frequency} • {med.duration}
                              </p>
                              {med.instructions && (
                                <p className="text-xs text-blue-600 mt-1">💡 {med.instructions}</p>
                              )}
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                                onClick={() => startEdit(med)}
                                title="Edit medicine"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => removeMedicine(med.id)}
                                title="Remove medicine"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 🔥 QUICK MEDICINE BUTTONS - UPDATED (API se medicines) */}
                <QuickMedicineButtons 
                  medicines={medicines}
                  setMedicines={setMedicines}
                  orthopedicMedicines={orthopedicMedicines}
                />

                {/* Add Medicine Form */}
                <div className="space-y-3 p-3 rounded-xl border border-dashed border-border">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <Input
                        placeholder="Enter custom medicine name"
                        value={newMedicine.name}
                        onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                        className="h-9 bg-secondary border-0 shadow-neu-inset text-sm"
                      />
                    </div>
                    <Input
                      placeholder="Dosage (e.g., 1 tab)"
                      value={newMedicine.dosage}
                      onChange={(e) => setNewMedicine({ ...newMedicine, dosage: e.target.value })}
                      className="h-9 bg-secondary border-0 shadow-neu-inset text-sm"
                    />
                    <Select
                      value={newMedicine.frequency}
                      onValueChange={(value) => setNewMedicine({ ...newMedicine, frequency: value })}
                    >
                      <SelectTrigger className="h-9 bg-secondary border-0 shadow-neu-inset">
                        <SelectValue placeholder="Frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        {frequencyOptions.map((freq) => (
                          <SelectItem key={freq} value={freq}>
                            {freq}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={newMedicine.duration}
                      onValueChange={(value) => setNewMedicine({ ...newMedicine, duration: value })}
                    >
                      <SelectTrigger className="h-9 bg-secondary border-0 shadow-neu-inset">
                        <SelectValue placeholder="Duration" />
                      </SelectTrigger>
                      <SelectContent>
                        {durationOptions.map((dur) => (
                          <SelectItem key={dur} value={dur}>
                            {dur}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Instructions"
                      value={newMedicine.instructions}
                      onChange={(e) => setNewMedicine({ ...newMedicine, instructions: e.target.value })}
                      className="h-9 bg-secondary border-0 shadow-neu-inset text-sm"
                    />
                  </div>
                  <Button
                    onClick={addMedicine}
                    disabled={!newMedicine.name || !newMedicine.frequency || !newMedicine.duration}
                    className="w-full"
                    variant="hero"
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Custom Medicine
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Follow-up & Instructions */}
            <AccordionItem value="followup" className="bg-card shadow-neu-md border-0 rounded-xl overflow-hidden">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" />
                  <span className="font-semibold">Follow-up & Fees</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Follow-up Date</Label>
                    <Input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="h-9 bg-secondary border-0 shadow-neu-inset"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Consultation Fee (₹)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder={visitType === 'followup' ? '150' : '250'}
                        value={fees}
                        onChange={(e) => setFees(e.target.value)}
                        className="pl-9 h-9 bg-secondary border-0 shadow-neu-inset"
                      />
                    </div>
                    
                    {/* 🔥 QUICK FEE BUTTONS - ADDED */}
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => setFees('150')}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${
                          fees === '150' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        ₹150
                      </button>
                      <button
                        onClick={() => setFees('250')}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${
                          fees === '250' ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        ₹250
                      </button>
                      <button
                        onClick={() => setFees('500')}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${
                          fees === '500' ? 'bg-purple-100 text-purple-700 border-purple-300' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        ₹500
                      </button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mt-2">
                      {visitType === 'followup' ? 'Follow-up fee: ₹150' : 'New consultation: ₹250'}
                    </p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm">Special Instructions</Label>
                  <Textarea
                    placeholder="Rest, Ice, Compression, Elevation (RICE), Physiotherapy exercises, Activity modifications..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="min-h-20 bg-secondary border-0 shadow-neu-inset rounded-xl"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* 🔥 MOBILE SAVE BUTTON - ADDED */}
      <MobileSaveButton 
        handleSmartSave={handleSmartSave}
        isSaving={isSaving}
        medicines={medicines}
      />
    </div>
  );
}