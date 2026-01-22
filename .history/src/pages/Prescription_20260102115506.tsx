import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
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
import { masterService, prescriptionService, patientService } from '@/services/api';

const frequencyOptions = ['Once daily (OD)', 'Twice daily (BD)', 'Thrice daily (TDS)', 'Four times (QID)', 'SOS/As needed', 'Before meals', 'After meals', 'At bedtime (HS)'];
const durationOptions = ['3 days', '5 days', '7 days', '10 days', '14 days', '3 weeks', '1 month', '6 weeks', '2 months', '3 months'];

export default function Prescription() {
  const { patientId } = useParams();
  const [searchParams] = useSearchParams();
  const rxId = searchParams.get('rx');
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getPatientById, addPrescription, updatePatient, prescriptions, updatePrescription } = useAppStore();
  const printRef = useRef<HTMLDivElement>(null);

  // ✅ API DATA STATES
  const [orthopedicMedicines, setOrthopedicMedicines] = useState<string[]>([]);
  const [orthopedicDiagnosis, setOrthopedicDiagnosis] = useState<string[]>([]);
  const [orthopedicInvestigations, setOrthopedicInvestigations] = useState<string[]>([]);
  const [loadingMasterData, setLoadingMasterData] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const existingRx = rxId ? prescriptions.find((p) => p.id === rxId) : undefined;
  const resolvedPatientId = existingRx?.patientId || patientId || '';
  const patient = getPatientById(resolvedPatientId);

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
      if (!patient?.uhid) return;
      
      setLoadingHistory(true);
      try {
        const response = await prescriptionService.getPatientPrescriptions(patient.uhid);
        
        if (response.success && response.data && response.data.length > 0) {
          setPatientHistory(response.data);
          
          // Auto-set to follow-up if patient has previous prescriptions
          setVisitType('followup');
          
          toast({
            title: 'Follow-up Patient',
            description: `Patient has ${response.data.length} previous prescription(s)`,
          });
        } else {
          setVisitType('new');
        }
      } catch (error) {
        console.error('Error loading patient history:', error);
        setVisitType('new');
      } finally {
        setLoadingHistory(false);
      }
    };

    loadPatientHistory();
  }, [patient?.uhid, toast]);

  // Fallback data functions
  const getFallbackMedicines = () => [
    'Paracetamol 500mg', 'Paracetamol 650mg', 'Aceclofenac 100mg', 'Aceclofenac + Paracetamol',
    'Etoricoxib 60mg', 'Etoricoxib 90mg', 'Etoricoxib 120mg', 'Diclofenac 50mg',
    'Ibuprofen 400mg', 'Naproxen 250mg', 'Calcium + Vitamin D3', 'Shelcal 500',
    'Shelcal HD', 'Gemcal', 'Calcimax Forte', 'Pantoprazole 40mg', 'Ranitidine 150mg',
    'Omeprazole 20mg', 'Thiocolchicoside 4mg', 'Methycobalamin 1500mcg', 'Pregabalin 75mg',
    'Pregabalin 150mg', 'Gabapentin 300mg', 'Trypsin Chymotrypsin', 'Serratiopeptidase',
    'Glucosamine + Chondroitin', 'Diacerein 50mg', 'Collagen Peptides'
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

  // ✅ LOADING STATE
  if (loadingMasterData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading prescription options...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-12">
        <Bone className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">Patient not found</h3>
        <p className="text-muted-foreground mb-4">Register a new patient first</p>
        <div className="flex gap-3 justify-center">
          <Button variant="neu" onClick={() => navigate('/dashboard/queue')}>
            Go to Queue
          </Button>
          <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
            Register Patient
          </Button>
        </div>
      </div>
    );
  }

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
    }
  };

  const removeMedicine = (id: string) => {
    setMedicines(medicines.filter((m) => m.id !== id));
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

  // ✅ UPDATED SAVE FUNCTION WITH VISIT TYPE
  // const handleSave = async () => {
  //   if (!patient) {
  //     toast({
  //       title: 'Error',
  //       description: 'Patient not found',
  //       variant: 'destructive',
  //     });
  //     return;
  //   }

  //   setIsSaving(true);

  //   try {
  //     // Calculate fee based on visit type
  //     const consultationFee = fees ? parseFloat(fees) : (visitType === 'followup' ? 150 : 250);

  //     const prescriptionData = {
  //       uhid: patient.uhid,
  //       patientName: patient.name,
  //       age: patient.age,
  //       gender: patient.sex,
  //       visitType: visitType,
  //       clinicalExamination: symptoms,
  //       diagnosis: diagnosis,
  //       investigations: selectedInvestigations,
  //       medicines: medicines.map(med => ({
  //         name: med.name,
  //         dosage: med.dosage,
  //         frequency: med.frequency, 
  //         duration: med.duration,
  //         instructions: med.instructions,
  //         price: 0
  //       })),
  //       followUpDate: followUpDate ? new Date(followUpDate) : undefined,
  //       followUpInstructions: instructions,
  //       consultationFee: consultationFee,
  //       vitals: {
  //         bp: vitals.bp,
  //         pulse: vitals.pulse ? parseInt(vitals.pulse) : undefined,
  //         temp: vitals.temp ? parseFloat(vitals.temp) : undefined,
  //       }
  //     };

  //     console.log('Sending prescription to API:', prescriptionData);

  //     const response = await prescriptionService.createPrescription(prescriptionData);
      
  //     if (response.success) {
  //       const localPayload = {
  //         patientId: patient.id!,
  //         patientName: patient.name,
  //         diagnosis,
  //         symptoms,
  //         vitals: {
  //           bp: vitals.bp,
  //           pulse: vitals.pulse ? parseInt(vitals.pulse) : undefined,
  //           temp: vitals.temp ? parseFloat(vitals.temp) : undefined,
  //         },
  //         investigations: selectedInvestigations,
  //         medicines,
  //         followUpDate: followUpDate ? new Date(followUpDate) : undefined,
  //         instructions,
  //         fees: consultationFee,
  //       };

  //       if (existingRx) {
  //         updatePrescription(existingRx.id, localPayload);
  //         toast({
  //           title: 'Prescription Updated',
  //           description: `Prescription for ${patient.name} has been updated`,
  //         });
  //       } else {
  //         addPrescription(localPayload);
  //         toast({
  //           title: 'Prescription Saved',
  //           description: `Prescription for ${patient.name} has been saved (${visitType} visit)`,
  //         });
  //       }

  //       updatePatient(patient.id!, { status: 'completed' });
  //       navigate('/dashboard/prescriptions');
  //     } else {
  //       throw new Error(response.message || 'Failed to save prescription');
  //     }

  //   } catch (error: any) {
  //     console.error('API Save error:', error);
      
  //     const consultationFee = fees ? parseFloat(fees) : (visitType === 'followup' ? 150 : 250);
  //     const localPayload = {
  //       patientId: patient.id!,
  //       patientName: patient.name,
  //       diagnosis,
  //       symptoms,
  //       vitals: {
  //         bp: vitals.bp,
  //         pulse: vitals.pulse ? parseInt(vitals.pulse) : undefined,
  //         temp: vitals.temp ? parseFloat(vitals.temp) : undefined,
  //       },
  //       investigations: selectedInvestigations,
  //       medicines,
  //       followUpDate: followUpDate ? new Date(followUpDate) : undefined,
  //       instructions,
  //       fees: consultationFee,
  //     };

  //     if (existingRx) {
  //       updatePrescription(existingRx.id, localPayload);
  //       toast({
  //         title: 'Prescription Updated (Local)',
  //         description: 'Saved locally (API unavailable)',
  //       });
  //     } else {
  //       addPrescription(localPayload);
  //       toast({
  //         title: 'Prescription Saved (Local)',
  //         description: 'Saved locally (API unavailable)',
  //       });
  //     }

  //     updatePatient(patient.id!, { status: 'completed' });
  //     navigate('/dashboard/prescriptions');
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

const handleSave = async () => {
  if (!patient) {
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

    // ✅ FIXED: Backend schema ke according data prepare karo
    const prescriptionData = {
      uhid: patient.uhid,
      visitType: visitType,
      clinicalExamination: symptoms, // ✅ Yeh sahi hai - symptoms hi clinicalExamination hai
      chiefComplaints: [patient.chiefComplaint || ''].filter(c => c.trim() !== ''), // ✅ Chief complaint add karo
      diagnosis: diagnosis.filter(d => d.trim() !== ''), // ✅ Yeh sahi hai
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
      isCompleted: true  // ✅ IMPORTANT: Yeh add karo
    };

    // ✅ DEBUG LOGS DAALO
    console.log('📋 ========== PRESCRIPTION DATA FOR API ==========');
    console.log('Patient UHID:', patient.uhid);
    console.log('Patient Chief Complaint:', patient.chiefComplaint);
    console.log('Clinical Examination (symptoms):', symptoms);
    console.log('Diagnosis:', diagnosis);
    console.log('Medicines count:', medicines.length);
    console.log('Full data to send:', prescriptionData);
    console.log('==================================================');

    // ✅ API call with error handling
    const response = await prescriptionService.createPrescription(prescriptionData);
    
    console.log('✅ API Response:', response);

    if (response.success) {
      // Local store mein save karo
      const localPayload = {
        patientId: patient.id!,
        patientName: patient.name,
        diagnosis,
        symptoms, // ✅ Yeh wahi symptoms hai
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
        toast({
          title: 'Prescription Updated',
          description: `Prescription for ${patient.name} has been updated`,
        });
      } else {
        addPrescription(localPayload);
        toast({
          title: 'Prescription Saved!',
          description: `Prescription for ${patient.name} has been saved (${visitType} visit)`,
        });
      }

      updatePatient(patient.id!, { status: 'completed' });
      navigate('/dashboard/prescriptions');
    } else {
      throw new Error(response.message || 'Failed to save prescription');
    }

  } catch (error: any) {
    console.error('❌ PRESCRIPTION SAVE ERROR:', error);
    console.error('Error details:', error.response?.data);
    console.error('Error status:', error.response?.status);
    console.error('Request payload:', error.config?.data);
    
    // Fallback: Local store mein save karo
    const consultationFee = fees ? parseFloat(fees) : (visitType === 'followup' ? 150 : 250);
    const localPayload = {
      patientId: patient.id!,
      patientName: patient.name,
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
      toast({
        title: 'Prescription Updated (Local)',
        description: 'Saved locally due to API error',
        variant: 'default',
      });
    } else {
      addPrescription(localPayload);
      toast({
        title: 'Prescription Saved (Local)',
        description: 'Saved locally due to API error',
        variant: 'default',
      });
    }

    updatePatient(patient.id!, { status: 'completed' });
    navigate('/dashboard/prescriptions');
  } finally {
    setIsSaving(false);
  }
};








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
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; padding: 20px; font-size: 12px; line-height: 1.4; }
      
      /* Header Styles */
      .header { text-align: center; border-bottom: 2px solid #1E3A8A; padding-bottom: 10px; margin-bottom: 15px; }
      .doctor-info { text-align: center; margin: 10px 0 15px 0; line-height: 1.5; }
      .doctor-name { font-size: 18px; font-weight: bold; color: #1E3A8A; }
      .doctor-qualification { font-size: 14px; color: #1E3A8A; font-weight: 600; margin: 3px 0; }
      .doctor-experience { font-size: 12px; color: #555; margin: 2px 0; }
      .doctor-mobile { font-size: 12px; color: #555; margin-top: 3px; }
      
      .clinic-name { font-size: 22px; font-weight: bold; color: #1E3A8A; margin-bottom: 5px; }
      .clinic-subtitle { color: #666; font-size: 13px; }
      .contact-info { font-size: 11px; color: #888; margin-top: 5px; }
      
      /* Patient Info Styles */
      .patient-info { display: flex; justify-content: space-between; margin-bottom: 15px; padding: 10px; background: #f5f5f5; border-radius: 8px; }
      .patient-section { margin-bottom: 12px; }
      .patient-section-title { font-weight: bold; color: #1E3A8A; border-bottom: 1px solid #ddd; padding-bottom: 3px; margin-bottom: 5px; font-size: 12px; }
      .patient-section-content { font-size: 11px; color: #333; }
      
      /* General Styles */
      .section { margin-bottom: 15px; page-break-inside: avoid; }
      .section-title { font-weight: bold; color: #1E3A8A; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 8px; font-size: 13px; }
      .section-content { font-size: 11px; color: #333; }
      
      /* Table Styles */
      table { width: 100%; border-collapse: collapse; margin-top: 10px; page-break-inside: avoid; }
      th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; font-size: 11px; }
      th { background: #1E3A8A; color: white; font-weight: bold; }
      
      /* Rx Symbol */
      .rx-symbol { font-size: 20px; color: #1E3A8A; margin-right: 10px; }
      
      /* Footer Styles */
      .footer { margin-top: 25px; text-align: right; border-top: 1px solid #ddd; padding-top: 15px; page-break-inside: avoid; }
      .signature { margin-top: 40px; }
      .signature-line { border-top: 1px solid #000; width: 200px; margin: 5px 0; }
      .visit-type { display: inline-block; padding: 2px 8px; background: #10b981; color: white; border-radius: 4px; font-size: 10px; margin-left: 10px; }
      
      /* Print Specific */
      @media print { 
        body { print-color-adjust: exact; -webkit-print-color-adjust: exact; margin: 0; padding: 15px; }
        .no-print { display: none !important; }
        .section { page-break-inside: avoid; }
        table { page-break-inside: avoid; }
      }
      
      @page { margin: 0.5cm; }
    </style>
  `;

  const medicineRows = medicines.map((med, i) => `
    <tr>
      <td style="text-align: center; width: 5%;">${i + 1}</td>
      <td style="width: 35%;"><strong>${med.name}</strong></td>
      <td style="width: 15%;">${med.dosage || '-'}</td>
      <td style="width: 15%;">${med.frequency}</td>
      <td style="width: 15%;">${med.duration}</td>
      <td style="width: 15%;">${med.instructions || '-'}</td>
    </tr>
  `).join('');

  // Get medical history and allergies from patient
  const getMedicalHistory = () => {
    if (!patient.medicalHistory) return 'None';
    
    if (Array.isArray(patient.medicalHistory)) {
      return patient.medicalHistory.join(', ');
    } else if (typeof patient.medicalHistory === 'string') {
      return patient.medicalHistory.split(',').map(h => h.trim()).filter(h => h).join(', ');
    }
    return String(patient.medicalHistory || 'None');
  };

  const getAllergies = () => {
    if (!patient.allergies) return 'None';
    
    if (Array.isArray(patient.allergies)) {
      return patient.allergies.join(', ');
    } else if (typeof patient.allergies === 'string') {
      return patient.allergies.split(',').map(a => a.trim()).filter(a => a).join(', ');
    }
    return String(patient.allergies || 'None');
  };

  const consultationSection = type === 'consultation' ? `
    <div class="patient-section">
      <div class="patient-section-title">Chief Complaint</div>
      <div class="patient-section-content">${patient.chiefComplaint || 'N/A'}</div>
    </div>
    
    <div class="patient-section">
      <div class="patient-section-title">Medical History</div>
      <div class="patient-section-content">${getMedicalHistory()}</div>
    </div>
    
    <div class="patient-section">
      <div class="patient-section-title">Allergies</div>
      <div class="patient-section-content">${getAllergies()}</div>
    </div>
    
    <div class="section">
      <div class="section-title">Clinical Examination</div>
      <div class="section-content">${symptoms || 'N/A'}</div>
      <p><strong>Vitals:</strong> BP: ${vitals.bp || '-'} | Pulse: ${vitals.pulse || '-'} | Temp: ${vitals.temp || '-'}°F</p>
    </div>
    
    ${diagnosis.length > 0 ? `
      <div class="section">
        <div class="section-title">Diagnosis</div>
        <div class="section-content">${diagnosis.join(', ')}</div>
      </div>
    ` : ''}
    
    ${selectedInvestigations.length > 0 ? `
      <div class="section">
        <div class="section-title">Investigations Advised</div>
        <div class="section-content">${selectedInvestigations.join(', ')}</div>
      </div>
    ` : ''}
  ` : `
    <div class="patient-section">
      <div class="patient-section-title">Chief Complaint</div>
      <div class="patient-section-content">${patient.chiefComplaint || 'N/A'}</div>
    </div>
    
    <div class="patient-section">
      <div class="patient-section-title">Medical History</div>
      <div class="patient-section-content">${getMedicalHistory()}</div>
    </div>
    
    <div class="patient-section">
      <div class="patient-section-title">Allergies</div>
      <div class="patient-section-content">${getAllergies()}</div>
    </div>
  `;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Prescription - ${patient.name}</title>
      ${styles}
    </head>
    <body>
      <!-- Header with Doctor Info -->
      <div class="header">
        <div class="clinic-name">🦴 OrthoClinic</div>
        <div class="clinic-subtitle">Orthopedic & Joint Care Center</div>
        
        <div class="doctor-info">
          <div class="doctor-name">Dr. Ashish Kumar Singh</div>
          <div class="doctor-qualification">M.S. (Ortho)</div>
          <div class="doctor-experience">EX. Assit Professor. SAMC & PGI(Indore)</div>
          <div class="doctor-experience">CMCH(Bhopal)</div>
          <div class="doctor-mobile">Mob: 8454804064</div>
        </div>
        
        <div class="contact-info">
          Address: Your Clinic Address Here | Email: email@example.com
        </div>
      </div>
      
      <!-- Patient Information -->
      <div class="patient-info">
        <div style="flex: 2;">
          <strong>${patient.name}</strong> 
          <span class="visit-type">${visitType === 'followup' ? 'Follow-up' : 'New'} Visit</span><br/>
          ${patient.age} years | ${patient.gender || patient.sex}<br/>
          📞 ${patient.phone || patient.mobile || 'N/A'} 
          ${patient.address ? `<br/>🏠 ${patient.address}` : ''}
        </div>
        <div style="flex: 1; text-align: right;">
          <strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}<br/>
          <strong>Time:</strong> ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}<br/>
          ${patient.bmi ? `<strong>BMI:</strong> ${patient.bmi}` : ''}
        </div>
      </div>
      
      <!-- Patient Medical Details -->
      <div class="patient-details" style="display: flex; gap: 15px; margin-bottom: 15px;">
        <div style="flex: 1;">
          ${consultationSection}
        </div>
      </div>
      
      <!-- Medications Section -->
      ${medicines.length > 0 ? `
        <div class="section">
          <div class="section-title"><span class="rx-symbol">℞</span> Medications</div>
          <table>
            <thead>
              <tr>
                <th style="width: 5%;">#</th>
                <th style="width: 35%;">Medicine</th>
                <th style="width: 15%;">Dosage</th>
                <th style="width: 15%;">Frequency</th>
                <th style="width: 15%;">Duration</th>
                <th style="width: 15%;">Instructions</th>
              </tr>
            </thead>
            <tbody>
              ${medicineRows}
            </tbody>
          </table>
        </div>
      ` : ''}
      
      <!-- Special Instructions -->
      ${instructions ? `
        <div class="section">
          <div class="section-title">Special Instructions</div>
          <div class="section-content">${instructions}</div>
        </div>
      ` : ''}
      
      <!-- Follow-up -->
      ${followUpDate ? `
        <div class="section">
          <div class="section-title">Follow-up</div>
          <div class="section-content">
            📅 <strong>Date:</strong> ${new Date(followUpDate).toLocaleDateString('en-IN')}<br/>
            📝 <strong>Note:</strong> Please bring all reports on next visit
          </div>
        </div>
      ` : ''}
      
      <!-- Footer with Fee and Signature -->
      <div class="footer">
        ${fees ? `
          <div style="margin-bottom: 10px; text-align: left;">
            <strong>Consultation Fee (${visitType === 'followup' ? 'Follow-up' : 'New'}):</strong> ₹${fees}
          </div>
        ` : ''}
        
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px;">
          <div style="text-align: left; font-size: 10px; color: #666;">
            <div>Note: This is a computer generated prescription</div>
            <div>Valid with doctor's signature only</div>
          </div>
          
          <div class="signature" style="text-align: center;">
            <div class="signature-line"></div>
            <div style="margin-top: 5px;"><strong>Dr. Ashish Kumar Singh</strong></div>
            <div style="font-size: 10px; color: #666;">M.S. (Ortho)</div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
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
          <p className="text-muted-foreground">for {patient.name}</p>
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
          <Button variant="hero" onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {existingRx ? 'Update' : 'Save'}
          </Button>
        </div>
      </div>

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
                    <h2 className="text-xl font-bold">{patient.name}</h2>
                    {visitType === 'followup' && (
                      <Badge className="bg-green-500 hover:bg-green-600">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Follow-up
                      </Badge>
                    )}
                  </div>
                  <p className="text-primary-foreground/80">
                    {patient.age} years • {patient.gender}
                  </p>
                </div>
              </div>
            </div>
           <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{patient.phone}</span>
              </div>
              {patient.address && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{patient.address}</span>
                </div>
              )}
              <div className="pt-2 border-t border-border">
                <p className="text-sm text-muted-foreground">Chief Complaint</p>
                <p className="font-medium">{patient.chiefComplaint}</p>
              </div>
              
              {patient.medicalHistory && (() => {
                const historyArray = Array.isArray(patient.medicalHistory) 
                  ? patient.medicalHistory 
                  : typeof patient.medicalHistory === 'string'
                  ? patient.medicalHistory.split(',').map(h => h.trim()).filter(h => h)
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
              
              {patient.allergies && (() => {
                const allergiesArray = Array.isArray(patient.allergies) 
                  ? patient.allergies 
                  : typeof patient.allergies === 'string'
                  ? patient.allergies.split(',').map(a => a.trim()).filter(a => a)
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
              
              {patient.bmi && (
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">BMI</span>
                  <Badge variant="outline">{patient.bmi}</Badge>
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
                      <motion.div
                        key={med.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-secondary"
                      >
                        <span className="w-6 h-6 rounded-full gradient-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{med.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {med.dosage || ''} {med.dosage ? '•' : ''} {med.frequency} • {med.duration}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => removeMedicine(med.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Add Medicine Form */}
                <div className="space-y-3 p-3 rounded-xl border border-dashed border-border">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <Select
                        value={newMedicine.name}
                        onValueChange={(value) => setNewMedicine({ ...newMedicine, name: value })}
                      >
                        <SelectTrigger className="h-9 bg-secondary border-0 shadow-neu-inset">
                          <SelectValue placeholder="Select medicine" />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {orthopedicMedicines.map((med) => (
                            <SelectItem key={med} value={med}>
                              {med}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                    Add Medicine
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
                    <p className="text-xs text-muted-foreground mt-1">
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
    </div>
  );
}