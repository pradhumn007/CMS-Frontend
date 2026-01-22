// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion } from 'framer-motion';
// import {
//   User,
//   Phone,
//   MapPin,
//   Activity,
//   AlertTriangle,
//   Scale,
//   Ruler,
//   Save,
//   Share2,
//   FileText,
//   X,
//   Calendar,
//   Bone,
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
// import { Badge } from '@/components/ui/badge';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { useToast } from '@/hooks/use-toast';
// import { useAppStore } from '@/stores/useAppStore';
// import { patientService, masterService } from '@/services/api'; // Import APIs

// export default function RegisterPatient() {
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const { doctor, addPatient, addToQueue } = useAppStore();
  
//   const [isLoading, setIsLoading] = useState(false);
//   const [loadingMasterData, setLoadingMasterData] = useState(true);
//   const [allergyInput, setAllergyInput] = useState('');
  
//   // Master data states
//   const [medicalHistoryOptions, setMedicalHistoryOptions] = useState<string[]>([]);
//   const [orthopedicComplaints, setOrthopedicComplaints] = useState<string[]>([]);
//   const [commonAllergies, setCommonAllergies] = useState<string[]>([]);
  
//   const [formData, setFormData] = useState({
//     name: '',
//     age: '',
//     sex: '' as 'Male' | 'Female' | 'Other' | '', // Changed gender to sex
//     mobile: '', // Changed phone to mobile
//     address: '',
//     chiefComplaint: '',
//     medicalHistory: '',
//     allergies: '',
//     height: '',
//     weight: '',
//   });

//   // Load master data on component mount
// // useEffect update karo:
// useEffect(() => {
//   const loadMasterData = async () => {
//     try {
//       setLoadingMasterData(true);
      
//       const [historyResponse, complaintResponse, allergyResponse] = await Promise.all([
//         masterService.getMedicalHistoryOptions(),
//         masterService.getComplaintOptions(),
//         masterService.getAllergyOptions()
//       ]);
      
//       // ✅ Extract names from objects
//       const extractNames = (items: any[]): string[] => {
//         if (!Array.isArray(items)) return [];
//         return items.map(item => {
//           if (item && typeof item === 'object') {
//             return item.name || item.label || String(item);
//           }
//           return String(item);
//         });
//       };
      
//       setMedicalHistoryOptions(extractNames(historyResponse.data || historyResponse));
//       setOrthopedicComplaints(extractNames(complaintResponse.data || complaintResponse));
//       setCommonAllergies(extractNames(allergyResponse.data || allergyResponse));
      
//     } catch (error) {
//       console.error('Error loading master data:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to load form options',
//         variant: 'destructive',
//       });
//     } finally {
//       setLoadingMasterData(false);
//     }
//   };

//   loadMasterData();
// }, [toast]);

//   const calculateBMI = (): string => {
//     const height = parseFloat(formData.height) / 100;
//     const weight = parseFloat(formData.weight);
//     if (height > 0 && weight > 0) {
//       const bmi = weight / (height * height);
//       return bmi.toFixed(1);
//     }
//     return '-';
//   };

//   const getBMICategory = (bmi: string): { label: string; color: string } => {
//     const val = parseFloat(bmi);
//     if (isNaN(val)) return { label: '-', color: 'muted' };
//     if (val < 18.5) return { label: 'Underweight', color: 'warning' };
//     if (val < 25) return { label: 'Normal', color: 'success' };
//     if (val < 30) return { label: 'Overweight', color: 'warning' };
//     return { label: 'Obese', color: 'destructive' };
//   };

//   const addComplaint = (complaint: string) => {
//     const current = formData.chiefComplaint;
//     if (current && !current.includes(complaint)) {
//       setFormData({ ...formData, chiefComplaint: current + ', ' + complaint });
//     } else if (!current) {
//       setFormData({ ...formData, chiefComplaint: complaint });
//     }
//   };

//   const addAllergy = (allergy: string) => {
//     const current = formData.allergies;
//     if (current && !current.includes(allergy)) {
//       setFormData({ ...formData, allergies: current + ', ' + allergy });
//     } else if (!current) {
//       setFormData({ ...formData, allergies: allergy });
//     }
//     setAllergyInput('');
//   };

//   const removeAllergy = (allergy: string) => {
//     const allergies = formData.allergies.split(',')
//       .map(a => a.trim())
//       .filter(a => a !== allergy && a !== '');
//     setFormData({ ...formData, allergies: allergies.join(', ') });
//   };

//   const addMedicalHistory = (history: string) => {
//     const current = formData.medicalHistory;
//     if (current && !current.includes(history)) {
//       setFormData({ ...formData, medicalHistory: current + ', ' + history });
//     } else if (!current) {
//       setFormData({ ...formData, medicalHistory: history });
//     }
//   };

//   const removeMedicalHistory = (history: string) => {
//     const histories = formData.medicalHistory.split(',')
//       .map(h => h.trim())
//       .filter(h => h !== history && h !== '');
//     setFormData({ ...formData, medicalHistory: histories.join(', ') });
//   };

// // handleSubmit function mein yeh change karo:

// const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
  
//   // Validation
//   if (!formData.name || !formData.age || !formData.sex || !formData.mobile || !formData.chiefComplaint) {
//     toast({
//       title: 'Missing Required Fields',
//       description: 'Please fill in all required fields',
//       variant: 'destructive',
//     });
//     return;
//   }

//   setIsLoading(true);

//   try {
//     // Prepare data for API (matching backend schema)
//     const patientData = {
//       name: formData.name,
//       age: parseInt(formData.age),
//       sex: formData.sex,
//       mobile: formData.mobile,
//       address: formData.address || '',
//       chiefComplaint: formData.chiefComplaint,
//       medicalHistory: formData.medicalHistory || '',
//       allergies: formData.allergies || '',
//       height: formData.height || '',
//       weight: formData.weight || '',
//     };

//     console.log('Sending patient data:', patientData);

//     // Call API
//     const response = await patientService.registerPatient(patientData);
    
//     console.log('API Response:', response);

//     if (response.success) {
//       // ✅ Correct type for local patient
//       const localPatient = {
//         id: response.data.patient._id,
//         name: response.data.patient.name,
//         age: response.data.patient.age,
//         sex: response.data.patient.sex,  // ✅ Use 'sex' not 'gender'
//         mobile: response.data.patient.mobile,  // ✅ Use 'mobile' not 'phone'
//         address: response.data.patient.address,
//         chiefComplaint: response.data.patient.chiefComplaint,
//         uhid: response.data.patient.uhid,
//         status: 'waiting'
//       };

//       // ✅ Add patient to store
//       addPatient(localPatient);
      
//       // ✅ Add to queue with correct type
//       if (response.data.appointment) {
//         const queuePatient = {
//           ...localPatient,
//           appointmentId: response.data.appointment._id,
//           queueNumber: response.data.appointment.queueNumber,
//           gender: localPatient.sex.toLowerCase() as 'male' | 'female' | 'other'  // ✅ Add gender for display
//         };
//         addToQueue(queuePatient);
//       }

//       toast({
//         title: 'Patient Registered Successfully!',
//         description: `UHID: ${response.data.patient.uhid} • Queue: ${response.data.appointment?.queueNumber || 'N/A'}`,
//       });

//       // Navigate to prescription with patient ID
//       navigate(`/dashboard/prescription/${response.data.patient._id}`);
//     } else {
//       throw new Error(response.message || 'Registration failed');
//     }

//   } catch (error: any) {
//     console.error('Registration error:', error);
    
//     let errorMessage = 'Failed to register patient';
//     if (error.response) {
//       errorMessage = error.response.data?.message || error.response.statusText;
//     } else if (error.request) {
//       errorMessage = 'No response from server. Please check connection.';
//     } else if (error.message) {
//       errorMessage = error.message;
//     }

//     toast({
//       title: 'Registration Failed',
//       description: errorMessage,
//       variant: 'destructive',
//     });
//   } finally {
//     setIsLoading(false);
//   }
// };

//   const bmi = calculateBMI();
//   const bmiCategory = getBMICategory(bmi);

//   // Get current allergies array
//   const currentAllergies = formData.allergies.split(',')
//     .map(a => a.trim())
//     .filter(a => a !== '');

//   // Get current medical history array
//   const currentMedicalHistory = formData.medicalHistory.split(',')
//     .map(h => h.trim())
//     .filter(h => h !== '');

//   if (loadingMasterData) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-muted-foreground">Loading form options...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="space-y-6"
//       >
//         {/* Header */}
//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
//               <Bone className="w-8 h-8 text-primary" />
//               Register Patient
//             </h1>
//             <p className="text-muted-foreground mt-1">Add a new orthopedic patient</p>
//           </div>
//           <Button variant="ghost" onClick={() => navigate('/dashboard')}>
//             <X className="w-5 h-5 mr-2" />
//             Cancel
//           </Button>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-6">
//           {/* Basic Information */}
//           <Card className="bg-card shadow-neu-md border-0">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-lg">
//                 <User className="w-5 h-5 text-primary" />
//                 Basic Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="space-y-2 md:col-span-2">
//                 <Label htmlFor="name">Full Name *</Label>
//                 <Input
//                   id="name"
//                   placeholder="Patient full name"
//                   value={formData.name}
//                   onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                   className="h-11 bg-secondary border-0 shadow-neu-inset rounded-xl capitalize"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="age">Age *</Label>
//                 <div className="relative">
//                   <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//                   <Input
//                     id="age"
//                     type="number"
//                     placeholder="Age in years"
//                     value={formData.age}
//                     onChange={(e) => setFormData({ ...formData, age: e.target.value })}
//                     className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
//                     min="0"
//                     max="150"
//                     required
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="mobile">Phone Number *</Label>
//                 <div className="relative">
//                   <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//                   <Input
//                     id="mobile"
//                     placeholder="+91-9876543210"
//                     value={formData.mobile}
//                     onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
//                     className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                    
//                   />
//                 </div>
//               </div>

//               <div className="space-y-3 md:col-span-2">
//                 <Label>Sex *</Label>
//                 <RadioGroup
//                   value={formData.sex}
//                   onValueChange={(value) => setFormData({ ...formData, sex: value as 'Male' | 'Female' | 'Other' })}
//                   className="flex flex-wrap gap-4"
//                 >
//                   {['Male', 'Female', 'Other'].map((sex) => (
//                     <div key={sex} className="flex items-center space-x-2">
//                       <RadioGroupItem value={sex} id={`sex-${sex}`} />
//                       <Label htmlFor={`sex-${sex}`} className="capitalize cursor-pointer">
//                         {sex}
//                       </Label>
//                     </div>
//                   ))}
//                 </RadioGroup>
//               </div>

//               <div className="space-y-2 md:col-span-2">
//                 <Label htmlFor="address">Address</Label>
//                 <div className="relative">
//                   <MapPin className="absolute left-4 top-3 w-4 h-4 text-muted-foreground" />
//                   <Input
//                     id="address"
//                     placeholder="Full address"
//                     value={formData.address}
//                     onChange={(e) => setFormData({ ...formData, address: e.target.value })}
//                     className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
//                   />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Chief Complaint - Orthopedic */}
//           <Card className="bg-card shadow-neu-md border-0">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-lg">
//                 <Activity className="w-5 h-5 text-success" />
//                 Chief Complaint *
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="flex flex-wrap gap-2">
//                 {orthopedicComplaints.map((complaint) => (
//                   <Badge
//                     key={complaint}
//                     variant="outline"
//                     className="cursor-pointer py-2 px-3 hover:bg-primary hover:text-primary-foreground transition-all"
//                     onClick={() => addComplaint(complaint)}
//                   >
//                     {complaint}
//                   </Badge>
//                 ))}
//               </div>
//               <Textarea
//                 placeholder="Describe symptoms, duration, pain location (e.g., 'Right knee pain for 2 weeks, worse on walking')"
//                 value={formData.chiefComplaint}
//                 onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
//                 className="min-h-24 bg-secondary border-0 shadow-neu-inset rounded-xl resize-none"
//                 required
//               />
//             </CardContent>
//           </Card>

//           {/* Medical History */}
//           <Card className="bg-card shadow-neu-md border-0">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-lg">
//                 <FileText className="w-5 h-5 text-warning" />
//                 Medical History
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="flex flex-wrap gap-2">
//                 {medicalHistoryOptions.map((item) => (
//                   <Badge
//                     key={item}
//                     variant={currentMedicalHistory.includes(item) ? 'default' : 'secondary'}
//                     className={`cursor-pointer py-2 px-4 transition-all ${
//                       currentMedicalHistory.includes(item)
//                         ? 'gradient-primary text-primary-foreground'
//                         : 'hover:bg-secondary/80'
//                     }`}
//                     onClick={() => 
//                       currentMedicalHistory.includes(item)
//                         ? removeMedicalHistory(item)
//                         : addMedicalHistory(item)
//                     }
//                   >
//                     {item}
//                   </Badge>
//                 ))}
//               </div>
              
//               {currentMedicalHistory.length > 0 && (
//                 <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
//                   {currentMedicalHistory.map((item) => (
//                     <Badge
//                       key={item}
//                       variant="default"
//                       className="py-1 px-3 gap-1 gradient-primary text-primary-foreground"
//                     >
//                       {item}
//                       <X
//                         className="w-3 h-3 cursor-pointer"
//                         onClick={() => removeMedicalHistory(item)}
//                       />
//                     </Badge>
//                   ))}
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           {/* Allergies */}
//           <Card className="bg-card shadow-neu-md border-0">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-lg">
//                 <AlertTriangle className="w-5 h-5 text-destructive" />
//                 Allergies
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="flex flex-wrap gap-2">
//                 {commonAllergies.map((allergy) => (
//                   <Badge
//                     key={allergy}
//                     variant="outline"
//                     className={`cursor-pointer py-2 px-3 transition-all ${
//                       currentAllergies.includes(allergy)
//                         ? 'bg-destructive/10 border-destructive text-destructive'
//                         : 'hover:bg-secondary'
//                     }`}
//                     onClick={() =>
//                       currentAllergies.includes(allergy)
//                         ? removeAllergy(allergy)
//                         : addAllergy(allergy)
//                     }
//                   >
//                     {allergy}
//                   </Badge>
//                 ))}
//               </div>
              
//               <div className="flex gap-2">
//                 <Input
//                   placeholder="Add custom allergy"
//                   value={allergyInput}
//                   onChange={(e) => setAllergyInput(e.target.value)}
//                   onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy(allergyInput))}
//                   className="h-10 bg-secondary border-0 shadow-neu-inset rounded-xl"
//                 />
//                 <Button type="button" variant="secondary" onClick={() => addAllergy(allergyInput)}>
//                   Add
//                 </Button>
//               </div>

//               {currentAllergies.length > 0 && (
//                 <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
//                   {currentAllergies.map((allergy) => (
//                     <Badge
//                       key={allergy}
//                       variant="destructive"
//                       className="py-1 px-3 gap-1"
//                     >
//                       {allergy}
//                       <X
//                         className="w-3 h-3 cursor-pointer"
//                         onClick={() => removeAllergy(allergy)}
//                       />
//                     </Badge>
//                   ))}
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           {/* Vitals */}
//           <Card className="bg-card shadow-neu-md border-0">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-lg">
//                 <Scale className="w-5 h-5 text-accent" />
//                 Height & Weight
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="height">Height (cm)</Label>
//                   <div className="relative">
//                     <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//                     <Input
//                       id="height"
//                       type="number"
//                       placeholder="170"
//                       value={formData.height}
//                       onChange={(e) => setFormData({ ...formData, height: e.target.value })}
//                       className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
//                     />
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label htmlFor="weight">Weight (kg)</Label>
//                   <div className="relative">
//                     <Scale className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//                     <Input
//                       id="weight"
//                       type="number"
//                       placeholder="70"
//                       value={formData.weight}
//                       onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
//                       className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
//                     />
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label>BMI</Label>
//                   <div className={`h-11 rounded-xl px-4 flex items-center justify-between shadow-neu-inset ${
//                     bmiCategory.color === 'success' ? 'bg-success/10' :
//                     bmiCategory.color === 'warning' ? 'bg-warning/10' :
//                     bmiCategory.color === 'destructive' ? 'bg-destructive/10' : 'bg-secondary'
//                   }`}>
//                     <span className="text-lg font-bold">{bmi}</span>
//                     <span className={`text-sm font-medium ${
//                       bmiCategory.color === 'success' ? 'text-success' :
//                       bmiCategory.color === 'warning' ? 'text-warning' :
//                       bmiCategory.color === 'destructive' ? 'text-destructive' : 'text-muted-foreground'
//                     }`}>
//                       {bmiCategory.label}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Actions */}
//           <div className="flex flex-col sm:flex-row gap-4 pt-4">
//             <Button 
//               type="submit" 
//               variant="hero" 
//               size="xl" 
//               className="flex-1" 
//               disabled={isLoading || loadingMasterData}
//             >
//               {isLoading ? (
//                 <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
//               ) : (
//                 <>
//                   <Save className="w-5 h-5" />
//                   Save & Write Prescription
//                 </>
//               )}
//             </Button>
//             <Button type="button" variant="neu" size="xl" className="sm:w-auto">
//               <Share2 className="w-5 h-5" />
//               WhatsApp Share
//             </Button>
//           </div>
//         </form>
//       </motion.div>
//     </div>
//   );
// }









import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Phone,
  MapPin,
  Activity,
  AlertTriangle,
  Scale,
  Ruler,
  Save,
  Share2,
  FileText,
  X,
  Calendar,
  Bone,
  Search,
  History,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/stores/useAppStore';
import { patientService, masterService } from '@/services/api';

export default function RegisterPatient() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { doctor, addPatient, addToQueue } = useAppStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMasterData, setLoadingMasterData] = useState(true);
  const [allergyInput, setAllergyInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  
  const [medicalHistoryOptions, setMedicalHistoryOptions] = useState<string[]>([]);
  const [orthopedicComplaints, setOrthopedicComplaints] = useState<string[]>([]);
  const [commonAllergies, setCommonAllergies] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    sex: '' as 'Male' | 'Female' | 'Other' | '',
    mobile: '',
    address: '',
    chiefComplaint: '',
    medicalHistory: '',
    allergies: '',
    height: '',
    weight: '',
  });

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        setLoadingMasterData(true);
        
        const [historyResponse, complaintResponse, allergyResponse] = await Promise.all([
          masterService.getMedicalHistoryOptions(),
          masterService.getComplaintOptions(),
          masterService.getAllergyOptions()
        ]);
        
        const extractNames = (items: any[]): string[] => {
          if (!Array.isArray(items)) return [];
          return items.map(item => {
            if (item && typeof item === 'object') {
              return item.name || item.label || String(item);
            }
            return String(item);
          });
        };
        
        setMedicalHistoryOptions(extractNames(historyResponse.data || historyResponse));
        setOrthopedicComplaints(extractNames(complaintResponse.data || complaintResponse));
        setCommonAllergies(extractNames(allergyResponse.data || allergyResponse));
        
      } catch (error) {
        console.error('Error loading master data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load form options',
          variant: 'destructive',
        });
      } finally {
        setLoadingMasterData(false);
      }
    };

    loadMasterData();
  }, [toast]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setSearchLoading(true);
    setSearchResult(null);
    
    try {
      const response = await patientService.searchPatient(searchQuery);
      
      if (response.success && response.data) {
        setSearchResult(response.data);
        
        // Auto-fill form
        setFormData({
          name: response.data.name || '',
          age: response.data.age?.toString() || '',
          sex: response.data.sex || response.data.gender || '',
          mobile: response.data.mobile || response.data.phone || '',
          address: response.data.address || '',
          chiefComplaint: '',
          medicalHistory: response.data.medicalHistory || '',
          allergies: response.data.allergies || '',
          height: response.data.height?.toString() || '',
          weight: response.data.weight?.toString() || '',
        });
        
        toast({
          title: 'Patient Found!',
          description: response.data.hasPrevious 
            ? `Follow-up patient • ${response.data.previousVisitCount || 0} previous visits`
            : `New patient registered`,
        });
      } else {
        toast({
          title: 'Patient Not Found',
          description: 'Register as new patient',
          variant: 'default',
        });
        resetForm();
      }
    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: 'Search Failed',
        description: 'Try registering as new patient',
        variant: 'destructive',
      });
    } finally {
      setSearchLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      age: '',
      sex: '',
      mobile: '',
      address: '',
      chiefComplaint: '',
      medicalHistory: '',
      allergies: '',
      height: '',
      weight: '',
    });
    setSearchQuery('');
    setSearchResult(null);
  };

  const calculateBMI = (): string => {
    const height = parseFloat(formData.height) / 100;
    const weight = parseFloat(formData.weight);
    if (height > 0 && weight > 0) {
      const bmi = weight / (height * height);
      return bmi.toFixed(1);
    }
    return '-';
  };

  const getBMICategory = (bmi: string): { label: string; color: string } => {
    const val = parseFloat(bmi);
    if (isNaN(val)) return { label: '-', color: 'muted' };
    if (val < 18.5) return { label: 'Underweight', color: 'warning' };
    if (val < 25) return { label: 'Normal', color: 'success' };
    if (val < 30) return { label: 'Overweight', color: 'warning' };
    return { label: 'Obese', color: 'destructive' };
  };

  const addComplaint = (complaint: string) => {
    const current = formData.chiefComplaint;
    if (current && !current.includes(complaint)) {
      setFormData({ ...formData, chiefComplaint: current + ', ' + complaint });
    } else if (!current) {
      setFormData({ ...formData, chiefComplaint: complaint });
    }
  };

  const addAllergy = (allergy: string) => {
    const current = formData.allergies;
    if (current && !current.includes(allergy)) {
      setFormData({ ...formData, allergies: current + ', ' + allergy });
    } else if (!current) {
      setFormData({ ...formData, allergies: allergy });
    }
    setAllergyInput('');
  };

  const removeAllergy = (allergy: string) => {
    const allergies = formData.allergies.split(',')
      .map(a => a.trim())
      .filter(a => a !== allergy && a !== '');
    setFormData({ ...formData, allergies: allergies.join(', ') });
  };

  const addMedicalHistory = (history: string) => {
    const current = formData.medicalHistory;
    if (current && !current.includes(history)) {
      setFormData({ ...formData, medicalHistory: current + ', ' + history });
    } else if (!current) {
      setFormData({ ...formData, medicalHistory: history });
    }
  };

  const removeMedicalHistory = (history: string) => {
    const histories = formData.medicalHistory.split(',')
      .map(h => h.trim())
      .filter(h => h !== history && h !== '');
    setFormData({ ...formData, medicalHistory: histories.join(', ') });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.age || !formData.sex || !formData.mobile || !formData.chiefComplaint) {
      toast({
        title: 'Missing Required Fields',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const patientData = {
        name: formData.name,
        age: parseInt(formData.age),
        sex: formData.sex,
        mobile: formData.mobile,
        address: formData.address || '',
        chiefComplaint: formData.chiefComplaint,
        medicalHistory: formData.medicalHistory || '',
        allergies: formData.allergies || '',
        height: formData.height || '',
        weight: formData.weight || '',
      };

      console.log('Sending patient data:', patientData);

      const response = await patientService.registerPatient(patientData);
      
      console.log('API Response:', response);

      if (response.success) {
        const localPatient = {
          id: response.data.patient._id,
          name: response.data.patient.name,
          age: response.data.patient.age,
          sex: response.data.patient.sex,
          mobile: response.data.patient.mobile,
          address: response.data.patient.address,
          chiefComplaint: response.data.patient.chiefComplaint,
          uhid: response.data.patient.uhid,
          status: 'waiting'
        };

        addPatient(localPatient);
        
        if (response.data.appointment) {
          const queuePatient = {
            ...localPatient,
            appointmentId: response.data.appointment._id,
            queueNumber: response.data.appointment.queueNumber,
            gender: localPatient.sex.toLowerCase() as 'male' | 'female' | 'other'
          };
          addToQueue(queuePatient);
        }

        toast({
          title: 'Patient Registered Successfully!',
          description: `UHID: ${response.data.patient.uhid} • Queue: ${response.data.appointment?.queueNumber || 'N/A'}`,
        });

        navigate(`/dashboard/prescription/${response.data.patient._id}`);
      } else {
        throw new Error(response.message || 'Registration failed');
      }

    } catch (error: any) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Failed to register patient';
      if (error.response) {
        errorMessage = error.response.data?.message || error.response.statusText;
      } else if (error.request) {
        errorMessage = 'No response from server. Please check connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'Registration Failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const bmi = calculateBMI();
  const bmiCategory = getBMICategory(bmi);
  const currentAllergies = formData.allergies.split(',')
    .map(a => a.trim())
    .filter(a => a !== '');
  const currentMedicalHistory = formData.medicalHistory.split(',')
    .map(h => h.trim())
    .filter(h => h !== '');

  if (loadingMasterData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading form options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Bone className="w-8 h-8 text-primary" />
              Register Patient
            </h1>
            <p className="text-muted-foreground mt-1">Add a new orthopedic patient</p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            <X className="w-5 h-5 mr-2" />
            Cancel
          </Button>
        </div>

        {/* Search Existing Patient */}
        <Card className="bg-card shadow-neu-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Search className="w-5 h-5 text-primary" />
              Search Existing Patient
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by UHID, Phone, or Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-3 bg-secondary border-0 rounded-xl shadow-neu-inset focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <Button 
                onClick={handleSearch} 
                disabled={searchLoading || !searchQuery}
                variant="hero"
                className="min-w-[100px]"
              >
                {searchLoading ? (
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  'Search'
                )}
              </Button>
            </div>
            
            {searchResult && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-primary/5 border border-primary/20 rounded-lg"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{searchResult.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        UHID: {searchResult.uhid} • {searchResult.age} years • {searchResult.sex || searchResult.gender}
                      </p>
                    </div>
                  </div>
                  {searchResult.hasPrevious && (
                    <Badge className="gradient-success text-primary-foreground px-3 py-1">
                      <History className="w-3 h-3 mr-1" />
                      Follow-up Patient
                    </Badge>
                  )}
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Phone</p>
                    <p className="font-medium">{searchResult.mobile || searchResult.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Previous Visits</p>
                    <p className="font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {searchResult.previousVisitCount || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p className="font-medium flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-success" />
                      {searchResult.hasPrevious ? 'Existing Patient' : 'New Patient'}
                    </p>
                  </div>
                </div>
                
                {searchResult.lastVisit && (
                  <div className="text-xs text-muted-foreground mt-3 pt-2 border-t">
                    Last visit: {new Date(searchResult.lastVisit).toLocaleDateString('en-IN')}
                  </div>
                )}
                
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      if (searchResult.uhid) {
                        navigate(`/dashboard/prescription/new?uhid=${searchResult.uhid}&type=followup`);
                      }
                    }}
                  >
                    Create Follow-up
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={resetForm}
                  >
                    Register New Anyway
                  </Button>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-primary" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Patient full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-11 bg-secondary border-0 shadow-neu-inset rounded-xl capitalize"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="age"
                    type="number"
                    placeholder="Age in years"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                    min="0"
                    max="150"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobile">Phone Number *</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="mobile"
                    placeholder="+91-9876543210"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 md:col-span-2">
                <Label>Sex *</Label>
                <RadioGroup
                  value={formData.sex}
                  onValueChange={(value) => setFormData({ ...formData, sex: value as 'Male' | 'Female' | 'Other' })}
                  className="flex flex-wrap gap-4"
                >
                  {['Male', 'Female', 'Other'].map((sex) => (
                    <div key={sex} className="flex items-center space-x-2">
                      <RadioGroupItem value={sex} id={`sex-${sex}`} />
                      <Label htmlFor={`sex-${sex}`} className="capitalize cursor-pointer">
                        {sex}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="address"
                    placeholder="Full address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Chief Complaint */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-success" />
                Chief Complaint *
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {orthopedicComplaints.map((complaint) => (
                  <Badge
                    key={complaint}
                    variant="outline"
                    className="cursor-pointer py-2 px-3 hover:bg-primary hover:text-primary-foreground transition-all"
                    onClick={() => addComplaint(complaint)}
                  >
                    {complaint}
                  </Badge>
                ))}
              </div>
              <Textarea
                placeholder="Describe symptoms, duration, pain location (e.g., 'Right knee pain for 2 weeks, worse on walking')"
                value={formData.chiefComplaint}
                onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                className="min-h-24 bg-secondary border-0 shadow-neu-inset rounded-xl resize-none"
                required
              />
            </CardContent>
          </Card>

          {/* Medical History */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5 text-warning" />
                Medical History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {medicalHistoryOptions.map((item) => (
                  <Badge
                    key={item}
                    variant={currentMedicalHistory.includes(item) ? 'default' : 'secondary'}
                    className={`cursor-pointer py-2 px-4 transition-all ${
                      currentMedicalHistory.includes(item)
                        ? 'gradient-primary text-primary-foreground'
                        : 'hover:bg-secondary/80'
                    }`}
                    onClick={() => 
                      currentMedicalHistory.includes(item)
                        ? removeMedicalHistory(item)
                        : addMedicalHistory(item)
                    }
                  >
                    {item}
                  </Badge>
                ))}
              </div>
              
              {currentMedicalHistory.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {currentMedicalHistory.map((item) => (
                    <Badge
                      key={item}
                      variant="default"
                      className="py-1 px-3 gap-1 gradient-primary text-primary-foreground"
                    >
                      {item}
                      <X
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => removeMedicalHistory(item)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Allergies */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Allergies
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {commonAllergies.map((allergy) => (
                  <Badge
                    key={allergy}
                    variant="outline"
                    className={`cursor-pointer py-2 px-3 transition-all ${
                      currentAllergies.includes(allergy)
                        ? 'bg-destructive/10 border-destructive text-destructive'
                        : 'hover:bg-secondary'
                    }`}
                    onClick={() =>
                      currentAllergies.includes(allergy)
                        ? removeAllergy(allergy)
                        : addAllergy(allergy)
                    }
                  >
                    {allergy}
                  </Badge>
                ))}
              </div>
              
              <div className="flex gap-2">
                <Input
                  placeholder="Add custom allergy"
                  value={allergyInput}
                  onChange={(e) => setAllergyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy(allergyInput))}
                  className="h-10 bg-secondary border-0 shadow-neu-inset rounded-xl"
                />
                <Button type="button" variant="secondary" onClick={() => addAllergy(allergyInput)}>
                  Add
                </Button>
              </div>

              {currentAllergies.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {currentAllergies.map((allergy) => (
                    <Badge
                      key={allergy}
                      variant="destructive"
                      className="py-1 px-3 gap-1"
                    >
                      {allergy}
                      <X
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => removeAllergy(allergy)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vitals */}
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Scale className="w-5 h-5 text-accent" />
                Height & Weight
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <div className="relative">
                    <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="height"
                      type="number"
                      placeholder="170"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <div className="relative">
                    <Scale className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="weight"
                      type="number"
                      placeholder="70"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>BMI</Label>
                  <div className={`h-11 rounded-xl px-4 flex items-center justify-between shadow-neu-inset ${
                    bmiCategory.color === 'success' ? 'bg-success/10' :
                    bmiCategory.color === 'warning' ? 'bg-warning/10' :
                    bmiCategory.color === 'destructive' ? 'bg-destructive/10' : 'bg-secondary'
                  }`}>
                    <span className="text-lg font-bold">{bmi}</span>
                    <span className={`text-sm font-medium ${
                      bmiCategory.color === 'success' ? 'text-success' :
                      bmiCategory.color === 'warning' ? 'text-warning' :
                      bmiCategory.color === 'destructive' ? 'text-destructive' : 'text-muted-foreground'
                    }`}>
                      {bmiCategory.label}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button 
              type="submit" 
              variant="hero" 
              size="xl" 
              className="flex-1" 
              disabled={isLoading || loadingMasterData}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save & Write Prescription
                </>
              )}
            </Button>
            <Button type="button" variant="neu" size="xl" className="sm:w-auto">
              <Share2 className="w-5 h-5" />
              WhatsApp Share
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}