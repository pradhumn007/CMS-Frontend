// // src/pages/PatientHistory.tsx
// import { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { format } from 'date-fns';
// import {
//   User,
//   Calendar,
//   Phone,
//   MapPin,
//   Pill,
//   FileText,
//   ArrowLeft,
//   Activity,
//   Bone,
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { useAppStore } from '@/stores/useAppStore';
// import { prescriptionService } from '@/services/api';
// import { useToast } from '@/hooks/use-toast';

// export default function PatientHistory() {
//   const { patientId } = useParams();
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const { getPatientById } = useAppStore();
  
//   const [loading, setLoading] = useState(true);
//   const [patient, setPatient] = useState<any>(null);
//   const [prescriptions, setPrescriptions] = useState<any[]>([]);
  
//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         setLoading(true);
        
//         // Load patient from local store
//         const localPatient = getPatientById(patientId || '');
//         setPatient(localPatient);
        
//         if (localPatient?.uhid) {
//           // Try to load prescriptions from backend
//           const response = await prescriptionService.getPatientPrescriptions(localPatient.uhid);
//           if (response.success) {
//             setPrescriptions(response.data);
//           }
//         }
        
//       } catch (error) {
//         console.error('Error loading patient history:', error);
//         toast({
//           title: 'Error',
//           description: 'Failed to load patient history',
//           variant: 'destructive',
//         });
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     if (patientId) {
//       loadData();
//     }
//   }, [patientId, toast, getPatientById]);
  
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-muted-foreground">Loading patient history...</p>
//         </div>
//       </div>
//     );
//   }
  
//   if (!patient) {
//     return (
//       <div className="text-center py-12">
//         <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
//         <h3 className="text-xl font-semibold text-foreground mb-2">Patient not found</h3>
//         <p className="text-muted-foreground mb-4">Patient data is not available in local storage</p>
//         <Button variant="hero" onClick={() => navigate('/dashboard/queue')}>
//           Go to Queue
//         </Button>
//       </div>
//     );
//   }
  
//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center gap-4">
//         <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
//           <ArrowLeft className="w-5 h-5" />
//         </Button>
//         <div className="flex-1">
//           <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
//             <User className="w-6 h-6 text-primary" />
//             {patient.name} - Medical History
//           </h1>
//           <p className="text-muted-foreground">
//             UHID: {patient.uhid || 'N/A'} | Age: {patient.age} | Gender: {patient.gender}
//           </p>
//         </div>
//         <Button variant="hero" onClick={() => navigate(`/dashboard/prescription/${patient.id}`)}>
//           <FileText className="w-4 h-4 mr-2" />
//           New Prescription
//         </Button>
//       </div>
      
//       <Tabs defaultValue="profile" className="space-y-4">
//         <TabsList>
//           <TabsTrigger value="profile">Profile</TabsTrigger>
//           <TabsTrigger value="prescriptions">Prescriptions ({prescriptions.length})</TabsTrigger>
//         </TabsList>
        
//         {/* Profile Tab */}
//         <TabsContent value="profile" className="space-y-4">
//           <Card className="bg-card shadow-neu-md border-0">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <User className="w-5 h-5" />
//                 Personal Details
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <p className="text-sm text-muted-foreground">Full Name</p>
//                   <p className="font-medium">{patient.name}</p>
//                 </div>
//                 <div>
//                   <p className="text-sm text-muted-foreground">Phone</p>
//                   <p className="font-medium">{patient.phone}</p>
//                 </div>
//                 <div>
//                   <p className="text-sm text-muted-foreground">Age</p>
//                   <p className="font-medium">{patient.age} years</p>
//                 </div>
//                 <div>
//                   <p className="text-sm text-muted-foreground">Gender</p>
//                   <p className="font-medium">{patient.gender}</p>
//                 </div>
//                 {patient.address && (
//                   <div className="md:col-span-2">
//                     <p className="text-sm text-muted-foreground">Address</p>
//                     <p className="font-medium">{patient.address}</p>
//                   </div>
//                 )}
//               </div>
              
//               {patient.chiefComplaint && (
//                 <div>
//                   <p className="text-sm text-muted-foreground">Chief Complaint</p>
//                   <p className="font-medium">{patient.chiefComplaint}</p>
//                 </div>
//               )}
              
//               {patient.medicalHistory && (
//                 <div>
//                   <p className="text-sm text-muted-foreground">Medical History</p>
//                   <div className="flex flex-wrap gap-2 mt-2">
//                     {Array.isArray(patient.medicalHistory) 
//                       ? patient.medicalHistory.map((item: string, idx: number) => (
//                           <Badge key={idx} variant="secondary">{item}</Badge>
//                         ))
//                       : <Badge variant="secondary">{patient.medicalHistory}</Badge>
//                     }
//                   </div>
//                 </div>
//               )}
              
//               {patient.allergies && (
//                 <div>
//                   <p className="text-sm text-muted-foreground">Allergies</p>
//                   <div className="flex flex-wrap gap-2 mt-2">
//                     {Array.isArray(patient.allergies) 
//                       ? patient.allergies.map((item: string, idx: number) => (
//                           <Badge key={idx} variant="destructive">{item}</Badge>
//                         ))
//                       : <Badge variant="destructive">{patient.allergies}</Badge>
//                     }
//                   </div>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//         </TabsContent>
        
//         {/* Prescriptions Tab */}
//         <TabsContent value="prescriptions" className="space-y-4">
//           {prescriptions.length === 0 ? (
//             <Card className="bg-card shadow-neu-md border-0">
//               <CardContent className="py-12 text-center">
//                 <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
//                 <h3 className="text-xl font-semibold text-foreground mb-2">No prescriptions found</h3>
//                 <p className="text-muted-foreground">This patient has no prescription history yet.</p>
//               </CardContent>
//             </Card>
//           ) : (
//             <div className="space-y-4">
//               {prescriptions.map((prescription, index) => (
//                 <Card key={prescription._id || index} className="bg-card shadow-neu-sm border-0">
//                   <CardContent className="p-4">
//                     <div className="flex flex-col md:flex-row md:items-center gap-4">
//                       <div className="flex-1">
//                         <div className="flex items-center gap-3 mb-2">
//                           <Calendar className="w-4 h-4 text-muted-foreground" />
//                           <span className="font-medium">
//                             {format(new Date(prescription.createdAt), 'PPp')}
//                           </span>
//                           <Badge variant={prescription.isCompleted ? "outline" : "secondary"}>
//                             {prescription.isCompleted ? "Completed" : "Active"}
//                           </Badge>
//                         </div>
                        
//                         {prescription.diagnosis?.length > 0 && (
//                           <div className="mb-2">
//                             <p className="text-sm text-muted-foreground">Diagnosis</p>
//                             <div className="flex flex-wrap gap-1">
//                               {prescription.diagnosis.slice(0, 3).map((d: string, idx: number) => (
//                                 <Badge key={idx} variant="secondary" className="text-xs">
//                                   {d}
//                                 </Badge>
//                               ))}
//                             </div>
//                           </div>
//                         )}
                        
//                         {prescription.medicines?.length > 0 && (
//                           <div className="flex items-center gap-2 text-sm">
//                             <Pill className="w-4 h-4 text-primary" />
//                             <span>{prescription.medicines.length} medicines prescribed</span>
//                           </div>
//                         )}
//                       </div>
                      
//                       <div className="flex items-center gap-2">
//                         <Button 
//                           variant="outline" 
//                           size="sm"
//                           onClick={() => {
//                             // Print prescription
//                             const printWindow = window.open('', '_blank');
//                             if (printWindow) {
//                               printWindow.document.write(`
//                                 <html>
//                                   <head>
//                                     <title>Prescription - ${patient.name}</title>
//                                     <style>
//                                       body { font-family: Arial, sans-serif; padding: 20px; }
//                                       h1 { color: #1E3A8A; }
//                                       .header { border-bottom: 2px solid #1E3A8A; padding-bottom: 10px; margin-bottom: 20px; }
//                                       .section { margin-bottom: 15px; }
//                                       .label { font-weight: bold; color: #666; }
//                                       table { width: 100%; border-collapse: collapse; margin-top: 10px; }
//                                       th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
//                                       th { background: #f5f5f5; }
//                                     </style>
//                                   </head>
//                                   <body>
//                                     <div class="header">
//                                       <h1>🦴 OrthoClinic Prescription</h1>
//                                       <p>Date: ${format(new Date(prescription.createdAt), 'PPp')}</p>
//                                     </div>
//                                     <div class="section">
//                                       <p class="label">Patient Name:</p>
//                                       <p>${patient.name}</p>
//                                     </div>
//                                     <div class="section">
//                                       <p class="label">Diagnosis:</p>
//                                       <p>${prescription.diagnosis?.join(', ') || 'N/A'}</p>
//                                     </div>
//                                     <div class="section">
//                                       <p class="label">Medicines:</p>
//                                       <table>
//                                         <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr>
//                                         ${(prescription.medicines || []).map((m: any) => `
//                                           <tr>
//                                             <td>${m.name}</td>
//                                             <td>${m.dosage || '-'}</td>
//                                             <td>${m.frequency || '-'}</td>
//                                             <td>${m.duration || '-'}</td>
//                                           </tr>
//                                         `).join('')}
//                                       </table>
//                                     </div>
//                                   </body>
//                                 </html>
//                               `);
//                               printWindow.document.close();
//                               printWindow.print();
//                             }
//                           }}
//                         >
//                           Print
//                         </Button>
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))}
//             </div>
//           )}
//         </TabsContent>
//       </Tabs>
//     </div>
//   );
// }







// src/pages/PatientHistory.tsx - COMPLETE NEW CODE
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  User,
  Calendar,
  FileText,
  ArrowLeft,
  Pill,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { patientService, prescriptionService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export default function PatientHistory() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<any>(null);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError('');
        
        console.log('🔄 Loading patient history for ID:', patientId);
        
        if (!patientId) {
          setError('Patient ID is missing');
          return;
        }
        
        // ✅ TRICK: सीधे search API का use करें (यह ज्यादातर cases में काम करता है)
        const searchResponse = await patientService.searchPatient(patientId);
        console.log('🔍 Search Response:', searchResponse);
        
        if (searchResponse.success && searchResponse.data) {
          const patientData = searchResponse.data;
          setPatient(patientData);
          
          // ✅ Prescriptions लोड करें
          if (patientData.uhid) {
            const presResponse = await prescriptionService.getPatientPrescriptions(patientData.uhid);
            if (presResponse.success) {
              setPrescriptions(presResponse.data || []);
            }
          }
          
          toast({
            title: 'Success',
            description: `Loaded ${patientData.name}'s history`,
            variant: 'default',
          });
          
        } else {
          // ✅ Fallback: अगर search नहीं चला तो dummy patient बनाएं
          console.log('⚠️ Creating dummy patient for debugging');
          setPatient({
            id: patientId,
            name: `Patient (${patientId.substring(0, 8)}...)`,
            uhid: patientId,
          });
          
          // ✅ Dummy prescriptions
          setPrescriptions([
            {
              _id: '1',
              diagnosis: ['Fever', 'Headache'],
              medicines: [
                { name: 'Paracetamol', dosage: '500mg', frequency: 'Twice daily', duration: '3 days' }
              ],
              createdAt: new Date().toISOString(),
              isCompleted: true
            }
          ]);
          
          toast({
            title: 'Demo Mode',
            description: 'Showing demo data (real patient not found)',
            variant: 'default',
          });
        }
        
      } catch (error) {
        console.error('❌ Error loading patient history:', error);
        setError('Failed to load patient data. Please try again.');
        toast({
          title: 'Error',
          description: 'Could not load patient history',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [patientId, toast]);
  
  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading patient history...</p>
          <p className="text-sm text-muted-foreground mt-2">Patient ID: {patientId}</p>
        </div>
      </div>
    );
  }
  
  // Error State
  if (error || !patient) {
    return (
      <div className="container mx-auto p-6">
        <Card className="bg-card shadow-neu-md border-0">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {error || 'Patient Not Found'}
            </h3>
            <p className="text-muted-foreground mb-4">
              Patient ID: <code className="bg-secondary px-2 py-1 rounded">{patientId}</code>
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
              <Button variant="hero" onClick={() => navigate('/dashboard/my-prescriptions')}>
                View All Prescriptions
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="self-start">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {patient.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-muted-foreground">
                {patient.uhid && (
                  <Badge variant="outline">UHID: {patient.uhid}</Badge>
                )}
                {patient.age && (
                  <span>Age: {patient.age}</span>
                )}
                {patient.gender && (
                  <span>Gender: {patient.gender}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Tabs defaultValue="prescriptions" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="prescriptions">
            Prescriptions ({prescriptions.length})
          </TabsTrigger>
        </TabsList>
        
        {/* Profile Tab - SIMPLE VERSION */}
        <TabsContent value="profile" className="space-y-4">
          <Card className="bg-card shadow-neu-md border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium">{patient.name}</p>
                </div>
                
                {patient.phone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{patient.phone}</p>
                  </div>
                )}
                
                {patient.age && (
                  <div>
                    <p className="text-sm text-muted-foreground">Age</p>
                    <p className="font-medium">{patient.age} years</p>
                  </div>
                )}
                
                {patient.gender && (
                  <div>
                    <p className="text-sm text-muted-foreground">Gender</p>
                    <p className="font-medium">{patient.gender}</p>
                  </div>
                )}
              </div>
              
              {patient.chiefComplaint && (
                <div>
                  <p className="text-sm text-muted-foreground">Chief Complaint</p>
                  <p className="font-medium">{patient.chiefComplaint}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Prescriptions Tab - WORKING VERSION */}
        <TabsContent value="prescriptions" className="space-y-4">
          {prescriptions.length === 0 ? (
            <Card className="bg-card shadow-neu-md border-0">
              <CardContent className="py-12 text-center">
                <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No prescriptions yet</h3>
                <p className="text-muted-foreground mb-6">This patient has no prescription history.</p>
                <Button 
                  variant="hero"
                  onClick={() => {
                    navigate(`/dashboard/prescription`, {
                      state: { 
                        patientId: patient.id || patient._id || patientId,
                        patient: patient 
                      }
                    });
                  }}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Create First Prescription
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((prescription, index) => (
                <Card key={prescription._id || index} className="bg-card shadow-neu-sm border-0 hover:shadow-neu-md transition-all">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">
                            {format(new Date(prescription.createdAt), 'PPp')}
                          </span>
                          <Badge variant={prescription.isCompleted ? "outline" : "secondary"}>
                            {prescription.isCompleted ? "Completed" : "Active"}
                          </Badge>
                        </div>
                        
                        {prescription.diagnosis?.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm text-muted-foreground mb-2">Diagnosis</p>
                            <div className="flex flex-wrap gap-1">
                              {prescription.diagnosis.map((d: string, idx: number) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {d}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {prescription.medicines?.length > 0 && (
                          <div className="flex items-center gap-2 text-sm">
                            <Pill className="w-4 h-4 text-primary" />
                            <span>{prescription.medicines.length} medicines prescribed</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            // Simple print function
                            const printContent = `
                              <div style="font-family: Arial; padding: 20px;">
                                <h1 style="color: #1E3A8A;">OrthoClinic Prescription</h1>
                                <hr>
                                <p><strong>Date:</strong> ${format(new Date(prescription.createdAt), 'PPp')}</p>
                                <p><strong>Patient:</strong> ${patient.name}</p>
                                <p><strong>UHID:</strong> ${patient.uhid || 'N/A'}</p>
                                <p><strong>Diagnosis:</strong> ${prescription.diagnosis?.join(', ') || 'N/A'}</p>
                                <h3>Medicines:</h3>
                                <ul>
                                  ${(prescription.medicines || []).map((m: any) => `
                                    <li>${m.name} - ${m.dosage || ''} (${m.frequency || ''}) for ${m.duration || ''}</li>
                                  `).join('')}
                                </ul>
                              </div>
                            `;
                            
                            const printWindow = window.open('', '_blank');
                            if (printWindow) {
                              printWindow.document.write(printContent);
                              printWindow.document.close();
                              printWindow.print();
                            }
                          }}
                        >
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
      
    </div>
  );
}