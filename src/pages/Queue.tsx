// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//   Clock,
//   Phone,
//   User,
//   MoreVertical,
//   Trash2,
//   FileText,
//   Volume2,
//   MessageCircle,
//   CheckCircle2,
//   Stethoscope,
//   UserPlus,
//   RefreshCw,
//   History,
//   Sparkles,
//   Calendar,
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { useToast } from '@/hooks/use-toast';
// import { useAppStore } from '@/stores/useAppStore';
// import { appointmentService } from '@/services/api';

// export default function Queue() {
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const { updatePatient } = useAppStore();
  
//   const [speakingId, setSpeakingId] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [queueData, setQueueData] = useState<any[]>([]);

//   // ✅ Load queue with patient details
//   useEffect(() => {
//     const loadQueue = async () => {
//       try {
//         setLoading(true);
        
//         const appointmentsResponse = await appointmentService.getAllTodayAppointments();
//         console.log('All Appointments:', appointmentsResponse);
        
//         if (!appointmentsResponse.success || !Array.isArray(appointmentsResponse.data)) {
//           toast({
//             title: 'Warning',
//             description: 'No appointments found',
//             variant: 'default',
//           });
//           return;
//         }
        
//         // ✅ Enrich appointments with patient data
//         const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
//           const patientData = appointment.patientId || {};
          
//           // ✅ Determine if this is a follow-up patient
//           const isFollowup = appointment.visitType === 'followup' || 
//                            (appointment.previousVisitCount && appointment.previousVisitCount > 0);
          
//           return {
//             id: appointment._id,
//             appointmentId: appointment._id,
//             queueNumber: appointment.queueNumber,
//             status: appointment.status,
//             visitType: isFollowup ? 'followup' : 'new',
//             isFollowup: isFollowup,
//             previousVisitCount: appointment.previousVisitCount || 0,
            
//             // Patient data
//             name: patientData.name || `Patient (${appointment.uhid})`,
//             patientName: patientData.name || `Patient (${appointment.uhid})`,
//             age: patientData.age || 0,
//             gender: patientData.gender || patientData.sex || 'male',
//             phone: patientData.phone || patientData.mobile || 'N/A',
//             uhid: appointment.uhid,
//             chiefComplaint: patientData.chiefComplaint || 'Not specified',
            
//             // Status conversion for UI
//             displayStatus: appointment.status === 'walkin' ? 'waiting' : 
//                          appointment.status === 'consulting' ? 'in-consultation' : 
//                          'completed'
//           };
//         });
        
//         console.log('Enriched Queue:', enrichedQueue);
//         setQueueData(enrichedQueue);
        
//       } catch (error: any) {
//         console.error('Error loading queue:', error);
//         toast({
//           title: 'Error',
//           description: error.message || 'Failed to load queue',
//           variant: 'destructive',
//         });
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadQueue();
//   }, [toast]);

//   const callPatient = async (patient: any) => {
//     if ('speechSynthesis' in window) {
//       setSpeakingId(patient.id);
//       const utterance = new SpeechSynthesisUtterance(
//         `Patient ${patient.name}, please proceed to the consultation room`
//       );
//       utterance.onend = () => setSpeakingId(null);
//       window.speechSynthesis.speak(utterance);
      
//       toast({
//         title: 'Calling Patient',
//         description: `${patient.name} has been called`,
//       });
//     }
//   };

//   const markStatus = async (patient: any, newStatus: string) => {
//     try {
//       const backendStatus = newStatus === 'waiting' ? 'walkin' : 
//                            newStatus === 'in-consultation' ? 'consulting' : 
//                            'completed';
      
//       await appointmentService.updateStatus(patient.appointmentId, backendStatus);
      
//       setQueueData(prev => 
//         prev.map(p => 
//           p.id === patient.id ? { ...p, status: backendStatus, displayStatus: newStatus } : p
//         )
//       );
      
//       toast({
//         title: 'Status Updated',
//         description: `${patient.name} is now ${newStatus.replace('-', ' ')}`,
//       });
//     } catch (error: any) {
//       console.error('Error updating status:', error);
//       toast({
//         title: 'Error',
//         description: error.message || 'Failed to update status',
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleRemove = async (patient: any) => {
//     try {
//       await appointmentService.updateStatus(patient.appointmentId, 'completed');
      
//       setQueueData(prev => 
//         prev.map(p => 
//           p.id === patient.id 
//             ? { ...p, status: 'completed', displayStatus: 'completed' } 
//             : p
//         )
//       );
      
//       toast({
//         title: 'Patient Completed',
//         description: `${patient.name} has been marked as done`,
//       });
//     } catch (error: any) {
//       console.error('Error removing patient:', error);
//       toast({
//         title: 'Error',
//         description: error.message || 'Failed to remove patient',
//         variant: 'destructive',
//       });
//     }
//   };

//   const refreshQueue = async () => {
//     try {
//       setLoading(true);
      
//       const appointmentsResponse = await appointmentService.getAllTodayAppointments();
      
//       if (appointmentsResponse.success && Array.isArray(appointmentsResponse.data)) {
//         const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
//           const patientData = appointment.patientId || {};
//           const isFollowup = appointment.visitType === 'followup' || 
//                            (appointment.previousVisitCount && appointment.previousVisitCount > 0);
          
//           return {
//             id: appointment._id,
//             appointmentId: appointment._id,
//             queueNumber: appointment.queueNumber,
//             status: appointment.status,
//             visitType: isFollowup ? 'followup' : 'new',
//             isFollowup: isFollowup,
//             previousVisitCount: appointment.previousVisitCount || 0,
//             name: patientData.name || `Patient (${appointment.uhid})`,
//             age: patientData.age || 0,
//             gender: patientData.gender || 'male',
//             phone: patientData.phone || 'N/A',
//             uhid: appointment.uhid,
//             chiefComplaint: patientData.chiefComplaint || 'Not specified',
//             displayStatus: appointment.status === 'walkin' ? 'waiting' : 
//                          appointment.status === 'consulting' ? 'in-consultation' : 
//                          'completed'
//           };
//         });
        
//         setQueueData(enrichedQueue);
        
//         toast({
//           title: 'Queue Refreshed',
//           description: `Loaded ${enrichedQueue.length} appointments`,
//         });
//       }
//     } catch (error) {
//       console.error('Error refreshing queue:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to refresh queue',
//         variant: 'destructive',
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'waiting':
//         return 'bg-warning/10 text-warning border-warning';
//       case 'in-consultation':
//         return 'bg-success/10 text-success border-success';
//       case 'completed':
//         return 'bg-muted text-muted-foreground border-muted';
//       default:
//         return '';
//     }
//   };

//   const waitingCount = queueData.filter((p) => p.displayStatus === 'waiting').length;
//   const inConsultationCount = queueData.filter((p) => p.displayStatus === 'in-consultation').length;
//   const completedCount = queueData.filter((p) => p.displayStatus === 'completed').length;
//   const followupCount = queueData.filter((p) => p.isFollowup && p.displayStatus !== 'completed').length;
//   const newPatientCount = queueData.filter((p) => !p.isFollowup && p.displayStatus !== 'completed').length;

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-bold text-foreground">Patient Queue</h1>
//           <p className="text-muted-foreground mt-1">
//             {waitingCount} waiting • {inConsultationCount} in consultation • {completedCount} completed
//           </p>
//         </div>
//         <div className="flex gap-2">
//           <Button variant="outline" onClick={refreshQueue} disabled={loading}>
//             <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
//             Refresh
//           </Button>
//           <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
//             <UserPlus className="w-5 h-5 mr-2" />
//             Add Patient
//           </Button>
//         </div>
//       </div>

//       {/* Queue Stats */}
//       <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-warning">{waitingCount}</p>
//             <p className="text-sm text-muted-foreground">Waiting</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-success">{inConsultationCount}</p>
//             <p className="text-sm text-muted-foreground">In Consultation</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-primary">{newPatientCount}</p>
//             <p className="text-sm text-muted-foreground">New Patients</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-green-600">{followupCount}</p>
//             <p className="text-sm text-muted-foreground">Follow-ups</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-muted-foreground">{completedCount}</p>
//             <p className="text-sm text-muted-foreground">Completed</p>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Loading State */}
//       {loading && (
//         <div className="text-center py-8">
//           <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
//           <p className="text-muted-foreground">Loading queue...</p>
//         </div>
//       )}

//       {/* Queue List */}
//       <Card className="bg-card shadow-neu-md border-0">
//         <CardHeader className="flex flex-row items-center justify-between">
//           <CardTitle className="flex items-center gap-2">
//             <Clock className="w-5 h-5 text-primary" />
//             Today's Queue
//           </CardTitle>
//           <div className="flex items-center gap-2">
//             <Badge variant="outline" className="flex items-center gap-1">
//               <User className="w-3 h-3" />
//               {newPatientCount} New
//             </Badge>
//             <Badge variant="outline" className="flex items-center gap-1">
//               <History className="w-3 h-3" />
//               {followupCount} Follow-up
//             </Badge>
//           </div>
//         </CardHeader>
//         <CardContent>
//           {queueData.length === 0 ? (
//             <div className="text-center py-12">
//               <Stethoscope className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
//               <h3 className="text-xl font-semibold text-foreground mb-2">
//                 {loading ? 'Loading...' : 'No patients in queue'}
//               </h3>
//               <p className="text-muted-foreground mb-6">
//                 {loading ? 'Fetching queue from server...' : 'Register a new patient to get started'}
//               </p>
//               {!loading && (
//                 <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
//                   <UserPlus className="w-5 h-5 mr-2" />
//                   Register First Patient
//                 </Button>
//               )}
//             </div>
//           ) : (
//             <div className="space-y-3">
//               <AnimatePresence>
//                 {queueData
//                   .sort((a, b) => {
//                     // Sort by status: in-consultation first, then waiting, then completed
//                     const statusOrder = { 'in-consultation': 1, 'waiting': 2, 'completed': 3 };
//                     return statusOrder[a.displayStatus] - statusOrder[b.displayStatus] || 
//                            (a.queueNumber || 0) - (b.queueNumber || 0);
//                   })
//                   .map((patient, index) => (
//                   <motion.div
//                     key={patient.id || index}
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, x: -100 }}
//                     className={`p-4 rounded-xl bg-secondary transition-all ${
//                       patient.displayStatus === 'in-consultation' ? 'ring-2 ring-success' : ''
//                     } ${patient.displayStatus === 'completed' ? 'opacity-60' : ''}`}
//                   >
//                     <div className="flex items-center gap-4">
//                       {/* Queue Number */}
//                       <div
//                         className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
//                           patient.displayStatus === 'in-consultation'
//                             ? 'gradient-success text-success-foreground animate-pulse-glow'
//                             : patient.displayStatus === 'completed'
//                             ? 'bg-muted text-muted-foreground'
//                             : patient.isFollowup
//                             ? 'gradient-green text-green-50'
//                             : 'gradient-primary text-primary-foreground'
//                         }`}
//                       >
//                         {patient.queueNumber || index + 1}
//                       </div>

//                       {/* Patient Info */}
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center gap-2 flex-wrap">
//                           <h3 className="font-semibold text-foreground">
//                             {patient.name}
//                           </h3>
//                           <Badge variant="outline" className={getStatusColor(patient.displayStatus)}>
//                             {patient.displayStatus === 'waiting' ? 'Waiting' :
//                             patient.displayStatus === 'in-consultation' ? 'Inside' : 'Done'}
//                           </Badge>
                          
//                           {/* ✅ VISIT TYPE BADGE */}
//                           {patient.isFollowup ? (
//                             <Badge variant="outline" className="flex items-center gap-1">
//                               <Sparkles className="w-3 h-3" />
//                               Follow-up
//                             </Badge>
//                           ) : (
//                             <Badge variant="secondary">
//                               New
//                             </Badge>
//                           )}
                          
//                           {/* Previous visit count */}
//                           {patient.isFollowup && patient.previousVisitCount > 0 && (
//                             <Badge variant="outline" className="text-xs">
//                               <History className="w-3 h-3 mr-1" />
//                               {patient.previousVisitCount} visits
//                             </Badge>
//                           )}
//                         </div>
//                         <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
//                           <span className="flex items-center gap-1">
//                             <User className="w-3 h-3" />
//                             {patient.age}y, {patient.gender}
//                           </span>
//                           {patient.phone && patient.phone !== 'N/A' && (
//                             <span className="flex items-center gap-1">
//                               <Phone className="w-3 h-3" />
//                               {patient.phone}
//                             </span>
//                           )}
//                           {patient.uhid && (
//                             <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
//                               UHID: {patient.uhid}
//                             </span>
//                           )}
//                         </div>
//                         {patient.chiefComplaint && patient.chiefComplaint !== 'Not specified' && (
//                           <p className="text-sm text-muted-foreground mt-1 truncate">
//                             {patient.chiefComplaint}
//                           </p>
//                         )}
//                       </div>

//                       {/* Actions */}
//                       <div className="flex items-center gap-2 shrink-0">
//                         {patient.displayStatus !== 'completed' && (
//                           <>
//                             <Button
//                               variant="neu"
//                               size="icon"
//                               onClick={() => callPatient(patient)}
//                               disabled={speakingId === patient.id || patient.displayStatus === 'completed'}
//                               className={speakingId === patient.id ? 'animate-pulse' : ''}
//                               title="Call Patient"
//                             >
//                               <Volume2 className="w-4 h-4" />
//                             </Button>

//                             <DropdownMenu>
//                               <DropdownMenuTrigger asChild>
//                                 <Button variant="ghost" size="icon">
//                                   <MoreVertical className="w-4 h-4" />
//                                 </Button>
//                               </DropdownMenuTrigger>
//                               <DropdownMenuContent align="end">
//                                 <DropdownMenuItem 
//                                   onClick={() => navigate(`/dashboard/prescription/${patient.uhid || patient.id}?visitType=${patient.isFollowup ? 'followup' : 'new'}`)}
//                                 >
//                                   <FileText className="w-4 h-4 mr-2" />
//                                   Write Prescription
//                                 </DropdownMenuItem>
//                                 {patient.displayStatus === 'waiting' && (
//                                   <DropdownMenuItem 
//                                     onClick={() => markStatus(patient, 'in-consultation')}
//                                   >
//                                     <Stethoscope className="w-4 h-4 mr-2" />
//                                     Mark Inside
//                                   </DropdownMenuItem>
//                                 )}
//                                 {patient.displayStatus !== 'completed' && (
//                                   <DropdownMenuItem 
//                                     onClick={() => markStatus(patient, 'completed')}
//                                   >
//                                     <CheckCircle2 className="w-4 h-4 mr-2" />
//                                     Mark Done
//                                   </DropdownMenuItem>
//                                 )}
//                                 {patient.phone && patient.phone !== 'N/A' && (
//                                   <DropdownMenuItem>
//                                     <MessageCircle className="w-4 h-4 mr-2" />
//                                     WhatsApp
//                                   </DropdownMenuItem>
//                                 )}
//                                 <DropdownMenuItem
//                                   onClick={() => handleRemove(patient)}
//                                   className="text-destructive focus:text-destructive"
//                                 >
//                                   <Trash2 className="w-4 h-4 mr-2" />
//                                   Remove
//                                 </DropdownMenuItem>
//                               </DropdownMenuContent>
//                             </DropdownMenu>
//                           </>
//                         )}
//                       </div>
//                     </div>
//                   </motion.div>
//                 ))}
//               </AnimatePresence>
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {/* Quick Stats Summary */}
//       {queueData.length > 0 && (
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4">
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//               <div className="text-center">
//                 <div className="text-2xl font-bold text-primary">{queueData.length}</div>
//                 <div className="text-sm text-muted-foreground">Total Patients</div>
//               </div>
//               <div className="text-center">
//                 <div className="text-2xl font-bold text-green-600">
//                   {queueData.filter(p => p.isFollowup).length}
//                 </div>
//                 <div className="text-sm text-muted-foreground">Follow-up Patients</div>
//               </div>
//               <div className="text-center">
//                 <div className="text-2xl font-bold text-warning">
//                   {queueData.filter(p => p.displayStatus === 'waiting').length}
//                 </div>
//                 <div className="text-sm text-muted-foreground">Waiting Now</div>
//               </div>
//               <div className="text-center">
//                 <div className="text-2xl font-bold text-success">
//                   {queueData.filter(p => p.displayStatus === 'in-consultation').length}
//                 </div>
//                 <div className="text-sm text-muted-foreground">In Consultation</div>
//               </div>
//             </div>
            
//             <div className="mt-4 pt-4 border-t border-border">
//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-muted-foreground">Average Wait Time</span>
//                 <span className="font-medium">~15 minutes</span>
//               </div>
//               <div className="flex items-center justify-between text-sm mt-2">
//                 <span className="text-muted-foreground">Next Available Slot</span>
//                 <span className="font-medium">30 minutes</span>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       )}
//     </div>
//   );
// }





// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//   Clock,
//   Phone,
//   User,
//   MoreVertical,
//   Trash2,
//   FileText,
//   Volume2,
//   MessageCircle,
//   CheckCircle2,
//   Stethoscope,
//   UserPlus,
//   RefreshCw,
//   History,
//   Sparkles,
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { useToast } from '@/hooks/use-toast';
// import { useAppStore } from '@/stores/useAppStore';
// import { appointmentService } from '@/services/api';

// export default function Queue() {
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const { updatePatient } = useAppStore();
  
//   const [speakingId, setSpeakingId] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [queueData, setQueueData] = useState<any[]>([]);

//   // ✅ Simple load queue
//   useEffect(() => {
//     const loadQueue = async () => {
//       try {
//         setLoading(true);
        
//         const appointmentsResponse = await appointmentService.getAllTodayAppointments();
        
//         if (!appointmentsResponse.success || !Array.isArray(appointmentsResponse.data)) {
//           toast({
//             title: 'Warning',
//             description: 'No appointments found',
//             variant: 'default',
//           });
//           return;
//         }
        
//         // ✅ SIMPLE FIX: Ekdum simple data mapping
//         const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
//           // ✅ IMPORTANT: Ye 4 tarike se patient ID nikal rahe hain
//           const patientId = 
//             appointment.patientId?._id ||           // Populated object se
//             appointment.patientId ||                // Direct string ID
//             appointment.uhid ||                     // UHID se
//             appointment._id;                        // Last resort: appointment ID

//           // ✅ Patient data
//           const patientData = appointment.patientId || {};
          
//           const isFollowup = appointment.visitType === 'followup' || 
//                            (appointment.previousVisitCount && appointment.previousVisitCount > 0);
          
//           return {
//             // Unique identifier
//             id: appointment._id + '-' + patientId,
            
//             // ✅ CRITICAL: Patient ID for navigation
//             patientId: patientId,
            
//             // Appointment data
//             appointmentId: appointment._id,
//             queueNumber: appointment.queueNumber,
//             status: appointment.status,
//             visitType: isFollowup ? 'followup' : 'new',
//             isFollowup: isFollowup,
//             previousVisitCount: appointment.previousVisitCount || 0,
//             uhid: appointment.uhid,
            
//             // Patient info
//             name: patientData.name || `Patient ${appointment.queueNumber}`,
//             age: patientData.age || 0,
//             gender: patientData.gender || patientData.sex || 'male',
//             phone: patientData.phone || patientData.mobile || 'N/A',
//             chiefComplaint: patientData.chiefComplaint || 'Not specified',
            
//             // UI status
//             displayStatus: appointment.status === 'walkin' ? 'waiting' : 
//                          appointment.status === 'consulting' ? 'in-consultation' : 
//                          'completed'
//           };
//         });
        
//         console.log('✅ Queue loaded with', enrichedQueue.length, 'patients');
        
//         // ✅ Debug log - Check all patients have ID
//         enrichedQueue.forEach((p, i) => {
//           console.log(`Patient ${i}: ${p.name} | ID: ${p.patientId} | Has ID: ${!!p.patientId}`);
//         });
        
//         setQueueData(enrichedQueue);
        
//       } catch (error: any) {
//         console.error('Error loading queue:', error);
//         toast({
//           title: 'Error',
//           description: error.message || 'Failed to load queue',
//           variant: 'destructive',
//         });
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadQueue();
//   }, [toast]);

//   // ✅ FOOLPROOF: Write Prescription function
//   const handleWritePrescription = (patient: any) => {
//     // ✅ Always use patient.patientId (jo humne upar set kiya)
//     const patientId = patient.patientId;
    
//     console.log('📝 Write Prescription clicked:', {
//       patientName: patient.name,
//       patientId: patientId,
//       type: typeof patientId,
//       isValid: !!patientId
//     });
    
//     if (!patientId) {
//       toast({
//         title: 'Error',
//         description: 'Cannot open prescription - Patient ID missing',
//         variant: 'destructive',
//       });
//       return;
//     }
    
    
//     // ✅ Navigate with patientId
//     navigate(`/dashboard/prescription/${patientId}`);
    
//     toast({
//       title: 'Opening Prescription',
//       description: `Writing prescription for ${patient.name}`,
//       variant: 'default',
//     });
//   };

//   // ✅ Rest functions same as before
//   const callPatient = async (patient: any) => {
//     if ('speechSynthesis' in window) {
//       setSpeakingId(patient.id);
//       const utterance = new SpeechSynthesisUtterance(
//         `Patient ${patient.name}, please proceed to the consultation room`
//       );
//       utterance.onend = () => setSpeakingId(null);
//       window.speechSynthesis.speak(utterance);
      
//       toast({
//         title: 'Calling Patient',
//         description: `${patient.name} has been called`,
//       });
//     }
//   };

//   const markStatus = async (patient: any, newStatus: string) => {
//     try {
//       const backendStatus = newStatus === 'waiting' ? 'walkin' : 
//                            newStatus === 'in-consultation' ? 'consulting' : 
//                            'completed';
      
//       await appointmentService.updateStatus(patient.appointmentId, backendStatus);
      
//       setQueueData(prev => 
//         prev.map(p => 
//           p.id === patient.id ? { ...p, status: backendStatus, displayStatus: newStatus } : p
//         )
//       );
      
//       toast({
//         title: 'Status Updated',
//         description: `${patient.name} is now ${newStatus.replace('-', ' ')}`,
//       });
//     } catch (error: any) {
//       console.error('Error updating status:', error);
//       toast({
//         title: 'Error',
//         description: error.message || 'Failed to update status',
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleRemove = async (patient: any) => {
//     try {
//       await appointmentService.updateStatus(patient.appointmentId, 'completed');
      
//       setQueueData(prev => 
//         prev.map(p => 
//           p.id === patient.id 
//             ? { ...p, status: 'completed', displayStatus: 'completed' } 
//             : p
//         )
//       );
      
//       toast({
//         title: 'Patient Completed',
//         description: `${patient.name} has been marked as done`,
//       });
//     } catch (error: any) {
//       console.error('Error removing patient:', error);
//       toast({
//         title: 'Error',
//         description: error.message || 'Failed to remove patient',
//         variant: 'destructive',
//       });
//     }
//   };

//   const refreshQueue = async () => {
//     try {
//       setLoading(true);
      
//       const appointmentsResponse = await appointmentService.getAllTodayAppointments();
      
//       if (appointmentsResponse.success && Array.isArray(appointmentsResponse.data)) {
//         const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
//           const patientId = 
//             appointment.patientId?._id ||
//             appointment.patientId ||
//             appointment.uhid ||
//             appointment._id;

//           const patientData = appointment.patientId || {};
//           const isFollowup = appointment.visitType === 'followup' || 
//                            (appointment.previousVisitCount && appointment.previousVisitCount > 0);
          
//           return {
//             id: appointment._id + '-' + patientId,
//             patientId: patientId,
//             appointmentId: appointment._id,
//             queueNumber: appointment.queueNumber,
//             status: appointment.status,
//             visitType: isFollowup ? 'followup' : 'new',
//             isFollowup: isFollowup,
//             previousVisitCount: appointment.previousVisitCount || 0,
//             name: patientData.name || `Patient ${appointment.queueNumber}`,
//             age: patientData.age || 0,
//             gender: patientData.gender || 'male',
//             phone: patientData.phone || 'N/A',
//             uhid: appointment.uhid,
//             chiefComplaint: patientData.chiefComplaint || 'Not specified',
//             displayStatus: appointment.status === 'walkin' ? 'waiting' : 
//                          appointment.status === 'consulting' ? 'in-consultation' : 
//                          'completed'
//           };
//         });
        
//         setQueueData(enrichedQueue);
        
//         toast({
//           title: 'Queue Refreshed',
//           description: `Loaded ${enrichedQueue.length} appointments`,
//         });
//       }
//     } catch (error) {
//       console.error('Error refreshing queue:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to refresh queue',
//         variant: 'destructive',
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'waiting':
//         return 'bg-warning/10 text-warning border-warning';
//       case 'in-consultation':
//         return 'bg-success/10 text-success border-success';
//       case 'completed':
//         return 'bg-muted text-muted-foreground border-muted';
//       default:
//         return '';
//     }
//   };

//   const waitingCount = queueData.filter((p) => p.displayStatus === 'waiting').length;
//   const inConsultationCount = queueData.filter((p) => p.displayStatus === 'in-consultation').length;
//   const completedCount = queueData.filter((p) => p.displayStatus === 'completed').length;
//   const followupCount = queueData.filter((p) => p.isFollowup && p.displayStatus !== 'completed').length;
//   const newPatientCount = queueData.filter((p) => !p.isFollowup && p.displayStatus !== 'completed').length;

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-bold text-foreground">Patient Queue</h1>
//           <p className="text-muted-foreground mt-1">
//             {waitingCount} waiting • {inConsultationCount} in consultation • {completedCount} completed
//           </p>
//         </div>
//         <div className="flex gap-2">
//           <Button variant="outline" onClick={refreshQueue} disabled={loading}>
//             <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
//             Refresh
//           </Button>
//           <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
//             <UserPlus className="w-5 h-5 mr-2" />
//             Add Patient
//           </Button>
//         </div>
//       </div>

//       {/* Queue Stats */}
//       <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-warning">{waitingCount}</p>
//             <p className="text-sm text-muted-foreground">Waiting</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-success">{inConsultationCount}</p>
//             <p className="text-sm text-muted-foreground">In Consultation</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-primary">{newPatientCount}</p>
//             <p className="text-sm text-muted-foreground">New Patients</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-green-600">{followupCount}</p>
//             <p className="text-sm text-muted-foreground">Follow-ups</p>
//           </CardContent>
//         </Card>
//         <Card className="bg-card shadow-neu-sm border-0">
//           <CardContent className="p-4 text-center">
//             <p className="text-3xl font-bold text-muted-foreground">{completedCount}</p>
//             <p className="text-sm text-muted-foreground">Completed</p>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Loading State */}
//       {loading && (
//         <div className="text-center py-8">
//           <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
//           <p className="text-muted-foreground">Loading queue...</p>
//         </div>
//       )}

//       {/* Queue List */}
//       <Card className="bg-card shadow-neu-md border-0">
//         <CardHeader className="flex flex-row items-center justify-between">
//           <CardTitle className="flex items-center gap-2">
//             <Clock className="w-5 h-5 text-primary" />
//             Today's Queue
//           </CardTitle>
//           <div className="flex items-center gap-2">
//             <Badge variant="outline" className="flex items-center gap-1">
//               <User className="w-3 h-3" />
//               {newPatientCount} New
//             </Badge>
//             <Badge variant="outline" className="flex items-center gap-1">
//               <History className="w-3 h-3" />
//               {followupCount} Follow-up
//             </Badge>
//           </div>
//         </CardHeader>
//         <CardContent>
//           {queueData.length === 0 ? (
//             <div className="text-center py-12">
//               <Stethoscope className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
//               <h3 className="text-xl font-semibold text-foreground mb-2">
//                 {loading ? 'Loading...' : 'No patients in queue'}
//               </h3>
//               <p className="text-muted-foreground mb-6">
//                 {loading ? 'Fetching queue from server...' : 'Register a new patient to get started'}
//               </p>
//               {!loading && (
//                 <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
//                   <UserPlus className="w-5 h-5 mr-2" />
//                   Register First Patient
//                 </Button>
//               )}
//             </div>
//           ) : (
//             <div className="space-y-3">
//               <AnimatePresence>
//                 {queueData
//                   .sort((a, b) => {
//                     const statusOrder = { 'in-consultation': 1, 'waiting': 2, 'completed': 3 };
//                     return statusOrder[a.displayStatus] - statusOrder[b.displayStatus] || 
//                            (a.queueNumber || 0) - (b.queueNumber || 0);
//                   })
//                   .map((patient, index) => (
//                   <motion.div
//                     key={patient.id || index}
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, x: -100 }}
//                     className={`p-4 rounded-xl bg-secondary transition-all ${
//                       patient.displayStatus === 'in-consultation' ? 'ring-2 ring-success' : ''
//                     } ${patient.displayStatus === 'completed' ? 'opacity-60' : ''}`}
//                   >
//                     <div className="flex items-center gap-4">
//                       {/* Queue Number */}
//                       <div
//                         className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
//                           patient.displayStatus === 'in-consultation'
//                             ? 'gradient-success text-success-foreground animate-pulse-glow'
//                             : patient.displayStatus === 'completed'
//                             ? 'bg-muted text-muted-foreground'
//                             : patient.isFollowup
//                             ? 'gradient-green text-green-50'
//                             : 'gradient-primary text-primary-foreground'
//                         }`}
//                       >
//                         {patient.queueNumber || index + 1}
//                       </div>

//                       {/* Patient Info */}
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center gap-2 flex-wrap">
//                           <h3 className="font-semibold text-foreground">
//                             {patient.name}
//                           </h3>
//                           <Badge variant="outline" className={getStatusColor(patient.displayStatus)}>
//                             {patient.displayStatus === 'waiting' ? 'Waiting' :
//                             patient.displayStatus === 'in-consultation' ? 'Inside' : 'Done'}
//                           </Badge>
                          
//                           {/* VISIT TYPE BADGE */}
//                           {patient.isFollowup ? (
//                             <Badge variant="outline" className="flex items-center gap-1">
//                               <Sparkles className="w-3 h-3" />
//                               Follow-up
//                             </Badge>
//                           ) : (
//                             <Badge variant="secondary">
//                               New
//                             </Badge>
//                           )}
                          
//                           {/* Previous visit count */}
//                           {patient.isFollowup && patient.previousVisitCount > 0 && (
//                             <Badge variant="outline" className="text-xs">
//                               <History className="w-3 h-3 mr-1" />
//                               {patient.previousVisitCount} visits
//                             </Badge>
//                           )}
//                         </div>
//                         <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
//                           <span className="flex items-center gap-1">
//                             <User className="w-3 h-3" />
//                             {patient.age}y, {patient.gender}
//                           </span>
//                           {patient.phone && patient.phone !== 'N/A' && (
//                             <span className="flex items-center gap-1">
//                               <Phone className="w-3 h-3" />
//                               {patient.phone}
//                             </span>
//                           )}
//                           {patient.uhid && (
//                             <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
//                               UHID: {patient.uhid}
//                             </span>
//                           )}
//                           {/* DEBUG: Show patient ID */}
//                           <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
//                             ID: {patient.patientId?.substring(0, 8)}...
//                           </span>
//                         </div>
//                         {patient.chiefComplaint && patient.chiefComplaint !== 'Not specified' && (
//                           <p className="text-sm text-muted-foreground mt-1 truncate">
//                             {patient.chiefComplaint}
//                           </p>
//                         )}
//                       </div>

//                       {/* Actions */}
//                       <div className="flex items-center gap-2 shrink-0">
//                         {patient.displayStatus !== 'completed' && (
//                           <>
//                             <Button
//                               variant="neu"
//                               size="icon"
//                               onClick={() => callPatient(patient)}
//                               disabled={speakingId === patient.id || patient.displayStatus === 'completed'}
//                               className={speakingId === patient.id ? 'animate-pulse' : ''}
//                               title="Call Patient"
//                             >
//                               <Volume2 className="w-4 h-4" />
//                             </Button>

//                             <DropdownMenu>
//                               <DropdownMenuTrigger asChild>
//                                 <Button variant="ghost" size="icon">
//                                   <MoreVertical className="w-4 h-4" />
//                                 </Button>
//                               </DropdownMenuTrigger>
//                               <DropdownMenuContent align="end">
//                                 {/* ✅ SIMPLE: Write Prescription navigation */}
//                                 <DropdownMenuItem 
//                                   onClick={() => handleWritePrescription(patient)}
//                                 >
//                                   <FileText className="w-4 h-4 mr-2" />
//                                   Write Prescription
//                                 </DropdownMenuItem>
//                                 {patient.displayStatus === 'waiting' && (
//                                   <DropdownMenuItem 
//                                     onClick={() => markStatus(patient, 'in-consultation')}
//                                   >
//                                     <Stethoscope className="w-4 h-4 mr-2" />
//                                     Mark Inside
//                                   </DropdownMenuItem>
//                                 )}
//                                 {patient.displayStatus !== 'completed' && (
//                                   <DropdownMenuItem 
//                                     onClick={() => markStatus(patient, 'completed')}
//                                   >
//                                     <CheckCircle2 className="w-4 h-4 mr-2" />
//                                     Mark Done
//                                   </DropdownMenuItem>
//                                 )}
//                                 {patient.phone && patient.phone !== 'N/A' && (
//                                   <DropdownMenuItem>
//                                     <MessageCircle className="w-4 h-4 mr-2" />
//                                     WhatsApp
//                                   </DropdownMenuItem>
//                                 )}
//                                 <DropdownMenuItem
//                                   onClick={() => handleRemove(patient)}
//                                   className="text-destructive focus:text-destructive"
//                                 >
//                                   <Trash2 className="w-4 h-4 mr-2" />
//                                   Remove
//                                 </DropdownMenuItem>
//                               </DropdownMenuContent>
//                             </DropdownMenu>
//                           </>
//                         )}
//                       </div>
//                     </div>
//                   </motion.div>
//                 ))}
//               </AnimatePresence>
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }









import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Phone,
  User,
  MoreVertical,
  Trash2,
  FileText,
  Volume2,
  MessageCircle,
  CheckCircle2,
  Stethoscope,
  UserPlus,
  RefreshCw,
  History,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/stores/useAppStore';
import { appointmentService } from '@/services/api';

export default function Queue() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { updatePatient } = useAppStore();
  
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [queueData, setQueueData] = useState<any[]>([]);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  // ✅ Debug ke saath load queue
  useEffect(() => {
    const loadQueue = async () => {
      try {
        setLoading(true);
        console.log('🚀 [QUEUE] Starting to load queue...');
        
        const appointmentsResponse = await appointmentService.getAllTodayAppointments();
        
        console.log('📡 [QUEUE] API Response:', {
          success: appointmentsResponse.success,
          dataLength: appointmentsResponse.data?.length,
          fullResponse: appointmentsResponse
        });
        
        // ✅ Agar data nahi hai
        if (!appointmentsResponse.success || !Array.isArray(appointmentsResponse.data)) {
          console.error('❌ [QUEUE] Invalid API response');
          toast({
            title: 'Warning',
            description: 'No appointments found or invalid response',
            variant: 'default',
          });
          setQueueData([]);
          return;
        }
        
        // ✅ DEBUG: Pehle 3 appointments check karo
        appointmentsResponse.data.slice(0, 3).forEach((app: any, idx: number) => {
          console.log(`🔍 [QUEUE] Appointment ${idx}:`, {
            _id: app._id,
            patientId: app.patientId,
            patientIdType: typeof app.patientId,
            patientIdIsObject: app.patientId && typeof app.patientId === 'object',
            patientIdString: app.patientId && typeof app.patientId === 'string',
            uhid: app.uhid,
            queueNumber: app.queueNumber,
            status: app.status,
          });
          
          // Agar patientId object hai toh uske keys check karo
          if (app.patientId && typeof app.patientId === 'object') {
            console.log(`   📦 [QUEUE] Patient Object keys:`, Object.keys(app.patientId));
            console.log(`   📦 [QUEUE] Patient Object _id:`, app.patientId._id);
            console.log(`   📦 [QUEUE] Patient Object name:`, app.patientId.name);
          }
        });
        
        // ✅ Data mapping with debug info
        const enrichedQueue = appointmentsResponse.data.map((appointment: any, index: number) => {
          // ✅ DEBUG: Har tarike se patient ID extract karo
          const patientIdFromObject = appointment.patientId?._id;
          const patientIdAsString = typeof appointment.patientId === 'string' ? appointment.patientId : null;
          const patientIdFromUhid = appointment.uhid;
          const patientIdFromAppointment = appointment._id;
          
          const patientId = 
            patientIdFromObject || 
            patientIdAsString || 
            patientIdFromUhid || 
            patientIdFromAppointment;
          
          console.log(`🆔 [QUEUE-PATIENT-${index}] ID Sources:`, {
            fromObject: patientIdFromObject,
            asString: patientIdAsString,
            fromUhid: patientIdFromUhid,
            fromAppointment: patientIdFromAppointment,
            finalPatientId: patientId,
            hasPatientId: !!patientId
          });
          
          // ✅ Patient data extract karo
          let patientData = {};
          if (appointment.patientId && typeof appointment.patientId === 'object') {
            patientData = appointment.patientId;
          } else if (appointment.patientDetails) {
            patientData = appointment.patientDetails;
          }
          
          const isFollowup = appointment.visitType === 'followup' || 
                           (appointment.previousVisitCount && appointment.previousVisitCount > 0);
          
          return {
            // Unique identifier
            id: appointment._id + '-' + patientId,
            
            // ✅ CRITICAL: Patient ID for navigation
            patientId: patientId,
            
            // ✅ Additional IDs for debugging
            rawPatientId: appointment.patientId,
            appointmentId: appointment._id,
            uhid: appointment.uhid,
            
            // Queue info
            queueNumber: appointment.queueNumber,
            status: appointment.status,
            visitType: isFollowup ? 'followup' : 'new',
            isFollowup: isFollowup,
            previousVisitCount: appointment.previousVisitCount || 0,
            
            // Patient info
            name: patientData.name || appointment.patientName || `Patient ${appointment.queueNumber || index + 1}`,
            age: patientData.age || appointment.age || 0,
            gender: patientData.gender || patientData.sex || appointment.gender || 'male',
            phone: patientData.phone || patientData.mobile || appointment.phone || 'N/A',
            chiefComplaint: patientData.chiefComplaint || appointment.chiefComplaint || 'Not specified',
            
            // UI status
            displayStatus: appointment.status === 'walkin' ? 'waiting' : 
                         appointment.status === 'consulting' ? 'in-consultation' : 
                         'completed'
          };
        });
        
        console.log('✅ [QUEUE] Final enriched queue:', {
          totalPatients: enrichedQueue.length,
          patientsWithId: enrichedQueue.filter(p => p.patientId).length,
          patientsWithoutId: enrichedQueue.filter(p => !p.patientId).length,
          firstPatient: enrichedQueue[0]
        });
        
        // ✅ Debug info store karo
        setDebugInfo({
          apiResponse: appointmentsResponse,
          enrichedQueue: enrichedQueue,
          timestamp: new Date().toISOString()
        });
        
        setQueueData(enrichedQueue);
        
        // ✅ Toast with detailed info
        toast({
          title: 'Queue Loaded',
          description: `Loaded ${enrichedQueue.length} patients, ${enrichedQueue.filter(p => p.patientId).length} with valid IDs`,
          variant: 'default',
        });
        
      } catch (error: any) {
        console.error('❌ [QUEUE] Error loading queue:', error);
        toast({
          title: 'Error',
          description: `Failed to load queue: ${error.message || 'Unknown error'}`,
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadQueue();
  }, [toast]);

  // ✅ FOOLPROOF: Write Prescription function with maximum debugging
  // const handleWritePrescription = (patient: any) => {
  //   console.log('🚨 [PRESCRIPTION] Button clicked for patient:', {
  //     patientName: patient.name,
  //     fullPatientObject: patient,
  //     patientId: patient.patientId,
  //     patientIdType: typeof patient.patientId,
  //     appointmentId: patient.appointmentId,
  //     uhid: patient.uhid,
  //     rawPatientId: patient.rawPatientId,
  //     rawPatientIdType: typeof patient.rawPatientId
  //   });
    
  //   // ✅ Multiple fallback strategies
  //   let patientId = null;
  //   let idSource = 'unknown';
    
  //   // Strategy 1: Direct patientId
  //   if (patient.patientId && patient.patientId.length > 5) {
  //     patientId = patient.patientId;
  //     idSource = 'patient.patientId';
  //   }
  //   // Strategy 2: Extract from combined ID
  //   else if (patient.id && patient.id.includes('-')) {
  //     const parts = patient.id.split('-');
  //     if (parts.length > 1 && parts[1].length > 5) {
  //       patientId = parts[1];
  //       idSource = 'patient.id split';
  //     } else if (parts[0].length > 5) {
  //       patientId = parts[0];
  //       idSource = 'patient.id first part';
  //     }
  //   }
  //   // Strategy 3: Use raw patientId
  //   else if (patient.rawPatientId) {
  //     if (typeof patient.rawPatientId === 'string' && patient.rawPatientId.length > 5) {
  //       patientId = patient.rawPatientId;
  //       idSource = 'patient.rawPatientId string';
  //     } else if (typeof patient.rawPatientId === 'object' && patient.rawPatientId._id) {
  //       patientId = patient.rawPatientId._id;
  //       idSource = 'patient.rawPatientId._id';
  //     }
  //   }
  //   // Strategy 4: Use appointment ID as last resort
  //   else if (patient.appointmentId && patient.appointmentId.length > 5) {
  //     patientId = patient.appointmentId;
  //     idSource = 'appointmentId';
  //     console.warn('⚠️ Using appointmentId as patientId - this might cause issues');
  //   }
    
  //   console.log('🔍 [PRESCRIPTION] ID Resolution:', {
  //     finalPatientId: patientId,
  //     idSource: idSource,
  //     isValid: !!patientId
  //   });
    
  //   // ✅ Agar patientId nahi mila
  //   if (!patientId) {
  //     console.error('❌ [PRESCRIPTION] No valid patient ID found!');
      
  //     // Show detailed error toast
  //     toast({
  //       title: 'Cannot Open Prescription',
  //       description: (
  //         <div className="space-y-1">
  //           <p>No valid patient ID found for {patient.name}</p>
  //           <p className="text-xs">Please check backend data structure</p>
  //         </div>
  //       ),
  //       variant: 'destructive',
  //       duration: 5000,
  //     });
      
  //     // Debug modal show kare (agar chahiye toh)
  //     setDebugInfo(prev => ({
  //       ...prev,
  //       prescriptionError: {
  //         patient,
  //         timestamp: new Date().toISOString(),
  //         message: 'No patient ID found'
  //       }
  //     }));
      
  //     return;
  //   }
    
  //   // ✅ Navigate karne se pehle final check
  //   console.log('📍 [PRESCRIPTION] Navigating to:', `/dashboard/prescription/${patientId}`);
  //   console.log('📋 [PRESCRIPTION] Navigation state:', {
  //     patientName: patient.name,
  //     patientId: patientId,
  //     idSource: idSource,
  //     appointmentId: patient.appointmentId,
  //     uhid: patient.uhid
  //   });
    
  //   // ✅ Navigate with extra state for debugging
  //   navigate(`/dashboard/prescription/${patientId}`, {
  //     state: {
  //       fromQueue: true,
  //       patientName: patient.name,
  //       originalPatientId: patient.patientId,
  //       resolvedPatientId: patientId,
  //       idSource: idSource,
  //       appointmentId: patient.appointmentId,
  //       uhid: patient.uhid,
  //       debugInfo: {
  //         rawPatientId: patient.rawPatientId,
  //         patientObject: patient
  //       }
  //     }
  //   });
    
  //   // ✅ Success toast
  //   toast({
  //     title: 'Opening Prescription',
  //     description: (
  //       <div className="space-y-1">
  //         <p>Writing prescription for {patient.name}</p>
  //         <p className="text-xs">ID: {patientId.substring(0, 12)}... ({idSource})</p>
  //       </div>
  //     ),
  //     variant: 'default',
  //   });
  // };


// Queue.tsx mein handleWritePrescription function ko replace karo yeh se:

const handleWritePrescription = (patient: any) => {
  console.log('🚨 [PRESCRIPTION] Button clicked for patient:', {
    patientName: patient.name,
    patientId: patient.patientId,
    type: typeof patient.patientId,
    isValid: !!patient.patientId
  });
  
  if (!patient.patientId) {
    toast({
      title: 'Error',
      description: 'Cannot open prescription - Patient ID missing',
      variant: 'destructive',
    });
    return;
  }
  
  // ✅ CRITICAL: Patient data prepare karo jo prescription page ko chahiye
  const patientDataForPrescription = {
    // Basic info
    id: patient.patientId,
    _id: patient.patientId, // MongoDB ID
    uhid: patient.uhid,
    name: patient.name,
    age: patient.age,
    gender: patient.gender,
    phone: patient.phone,
    
    // Prescription ke liye zaroori fields
    chiefComplaint: patient.chiefComplaint || 'Not specified',
    medicalHistory: patient.medicalHistory || [],
    allergies: patient.allergies || [],
    address: patient.address || '',
    bmi: patient.bmi || '',
    
    // Agar additional fields available hain toh include karo
    ...(patient.rawPatientId && typeof patient.rawPatientId === 'object' ? {
      // Agar rawPatientId object hai toh uske saare fields include karo
      ...patient.rawPatientId
    } : {})
  };
  
  console.log('📤 [QUEUE] Sending patient data to prescription:', patientDataForPrescription);
  
  // ✅ Navigate with FULL patient data in state
  navigate(`/dashboard/prescription/${patient.patientId}`, {
    state: {
      patientData: patientDataForPrescription,
      fromQueue: true,
      queuePatientId: patient.id,
      appointmentId: patient.appointmentId,
      timestamp: new Date().toISOString()
    }
  });
  
  toast({
    title: 'Opening Prescription',
    description: `Writing prescription for ${patient.name}`,
    variant: 'default',
  });
};


  // ✅ Debug panel toggle karne ke liye
  const [showDebug, setShowDebug] = useState(false);

  // ✅ Rest functions (unchanged)
  const callPatient = async (patient: any) => {
    if ('speechSynthesis' in window) {
      setSpeakingId(patient.id);
      const utterance = new SpeechSynthesisUtterance(
        `Patient ${patient.name}, please proceed to the consultation room`
      );
      utterance.onend = () => setSpeakingId(null);
      window.speechSynthesis.speak(utterance);
      
      toast({
        title: 'Calling Patient',
        description: `${patient.name} has been called`,
      });
    }
  };

  const markStatus = async (patient: any, newStatus: string) => {
    try {
      const backendStatus = newStatus === 'waiting' ? 'walkin' : 
                           newStatus === 'in-consultation' ? 'consulting' : 
                           'completed';
      
      await appointmentService.updateStatus(patient.appointmentId, backendStatus);
      
      setQueueData(prev => 
        prev.map(p => 
          p.id === patient.id ? { ...p, status: backendStatus, displayStatus: newStatus } : p
        )
      );
      
      toast({
        title: 'Status Updated',
        description: `${patient.name} is now ${newStatus.replace('-', ' ')}`,
      });
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const handleRemove = async (patient: any) => {
    try {
      await appointmentService.updateStatus(patient.appointmentId, 'completed');
      
      setQueueData(prev => 
        prev.map(p => 
          p.id === patient.id 
            ? { ...p, status: 'completed', displayStatus: 'completed' } 
            : p
        )
      );
      
      toast({
        title: 'Patient Completed',
        description: `${patient.name} has been marked as done`,
      });
    } catch (error: any) {
      console.error('Error removing patient:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove patient',
        variant: 'destructive',
      });
    }
  };

  const refreshQueue = async () => {
    try {
      setLoading(true);
      
      const appointmentsResponse = await appointmentService.getAllTodayAppointments();
      
      if (appointmentsResponse.success && Array.isArray(appointmentsResponse.data)) {
        const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
          const patientId = 
            appointment.patientId?._id ||
            appointment.patientId ||
            appointment.uhid ||
            appointment._id;

          const patientData = appointment.patientId || {};
          const isFollowup = appointment.visitType === 'followup' || 
                           (appointment.previousVisitCount && appointment.previousVisitCount > 0);
          
          return {
            id: appointment._id + '-' + patientId,
            patientId: patientId,
            rawPatientId: appointment.patientId,
            appointmentId: appointment._id,
            queueNumber: appointment.queueNumber,
            status: appointment.status,
            visitType: isFollowup ? 'followup' : 'new',
            isFollowup: isFollowup,
            previousVisitCount: appointment.previousVisitCount || 0,
            name: patientData.name || `Patient ${appointment.queueNumber}`,
            age: patientData.age || 0,
            gender: patientData.gender || 'male',
            phone: patientData.phone || 'N/A',
            uhid: appointment.uhid,
            chiefComplaint: patientData.chiefComplaint || 'Not specified',
            displayStatus: appointment.status === 'walkin' ? 'waiting' : 
                         appointment.status === 'consulting' ? 'in-consultation' : 
                         'completed'
          };
        });
        
        setQueueData(enrichedQueue);
        
        toast({
          title: 'Queue Refreshed',
          description: `Loaded ${enrichedQueue.length} appointments`,
        });
      }
    } catch (error) {
      console.error('Error refreshing queue:', error);
      toast({
        title: 'Error',
        description: 'Failed to refresh queue',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting':
        return 'bg-warning/10 text-warning border-warning';
      case 'in-consultation':
        return 'bg-success/10 text-success border-success';
      case 'completed':
        return 'bg-muted text-muted-foreground border-muted';
      default:
        return '';
    }
  };

  const waitingCount = queueData.filter((p) => p.displayStatus === 'waiting').length;
  const inConsultationCount = queueData.filter((p) => p.displayStatus === 'in-consultation').length;
  const completedCount = queueData.filter((p) => p.displayStatus === 'completed').length;
  const followupCount = queueData.filter((p) => p.isFollowup && p.displayStatus !== 'completed').length;
  const newPatientCount = queueData.filter((p) => !p.isFollowup && p.displayStatus !== 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header with Debug Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Patient Queue</h1>
          <p className="text-muted-foreground mt-1">
            {waitingCount} waiting • {inConsultationCount} in consultation • {completedCount} completed
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowDebug(!showDebug)}
            className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300"
          >
            <AlertCircle className="w-4 h-4 mr-2" />
            {showDebug ? 'Hide Debug' : 'Show Debug'}
          </Button>
          <Button variant="outline" onClick={refreshQueue} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
            <UserPlus className="w-5 h-5 mr-2" />
            Add Patient
          </Button>
        </div>
      </div>

      {/* Debug Panel */}
      {showDebug && debugInfo && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Debug Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-yellow-700 mb-2">Queue Statistics:</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div className="bg-white p-2 rounded border">
                  <p className="font-medium">Total Patients</p>
                  <p className="text-lg font-bold">{queueData.length}</p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <p className="font-medium">With Patient ID</p>
                  <p className="text-lg font-bold text-green-600">
                    {queueData.filter(p => p.patientId).length}
                  </p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <p className="font-medium">Without Patient ID</p>
                  <p className="text-lg font-bold text-red-600">
                    {queueData.filter(p => !p.patientId).length}
                  </p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <p className="font-medium">API Success</p>
                  <p className="text-lg font-bold">
                    {debugInfo.apiResponse?.success ? '✅' : '❌'}
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-yellow-700 mb-2">First Patient Details:</h4>
              {queueData[0] ? (
                <pre className="bg-white p-3 rounded border text-xs overflow-auto max-h-40">
                  {JSON.stringify(queueData[0], null, 2)}
                </pre>
              ) : (
                <p className="text-yellow-600">No patients in queue</p>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-yellow-700 mb-2">Patient ID Analysis:</h4>
              <div className="space-y-2">
                {queueData.slice(0, 5).map((patient, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border">
                    <div>
                      <span className="font-medium">{patient.name}</span>
                      <span className="text-xs text-gray-500 ml-2">({patient.queueNumber})</span>
                    </div>
                    <div className="text-xs">
                      <Badge variant={patient.patientId ? "default" : "destructive"}>
                        {patient.patientId ? 
                          `ID: ${patient.patientId.substring(0, 8)}...` : 
                          'NO ID'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                console.log('📋 Full Debug Info:', debugInfo);
                console.log('📋 Queue Data:', queueData);
                toast({
                  title: 'Debug Info Logged',
                  description: 'Check browser console for full details',
                  variant: 'default',
                });
              }}
              className="w-full"
            >
              Log All Debug Info to Console
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Rest of the component remains same */}
      {/* Queue Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-card shadow-neu-sm border-0">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-warning">{waitingCount}</p>
            <p className="text-sm text-muted-foreground">Waiting</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-neu-sm border-0">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-success">{inConsultationCount}</p>
            <p className="text-sm text-muted-foreground">In Consultation</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-neu-sm border-0">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary">{newPatientCount}</p>
            <p className="text-sm text-muted-foreground">New Patients</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-neu-sm border-0">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{followupCount}</p>
            <p className="text-sm text-muted-foreground">Follow-ups</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-neu-sm border-0">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-muted-foreground">{completedCount}</p>
            <p className="text-sm text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-muted-foreground">Loading queue...</p>
        </div>
      )}

      {/* Queue List */}
      <Card className="bg-card shadow-neu-md border-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Today's Queue
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {newPatientCount} New
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <History className="w-3 h-3" />
              {followupCount} Follow-up
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {queueData.length === 0 ? (
            <div className="text-center py-12">
              <Stethoscope className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {loading ? 'Loading...' : 'No patients in queue'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {loading ? 'Fetching queue from server...' : 'Register a new patient to get started'}
              </p>
              {!loading && (
                <Button variant="hero" onClick={() => navigate('/dashboard/register-patient')}>
                  <UserPlus className="w-5 h-5 mr-2" />
                  Register First Patient
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {queueData
                  .sort((a, b) => {
                    const statusOrder = { 'in-consultation': 1, 'waiting': 2, 'completed': 3 };
                    return statusOrder[a.displayStatus] - statusOrder[b.displayStatus] || 
                           (a.queueNumber || 0) - (b.queueNumber || 0);
                  })
                  .map((patient, index) => (
                  <motion.div
                    key={patient.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className={`p-4 rounded-xl bg-secondary transition-all ${
                      patient.displayStatus === 'in-consultation' ? 'ring-2 ring-success' : ''
                    } ${patient.displayStatus === 'completed' ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Queue Number */}
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
                          patient.displayStatus === 'in-consultation'
                            ? 'gradient-success text-success-foreground animate-pulse-glow'
                            : patient.displayStatus === 'completed'
                            ? 'bg-muted text-muted-foreground'
                            : patient.isFollowup
                            ? 'gradient-green text-green-50'
                            : 'gradient-primary text-primary-foreground'
                        }`}
                      >
                        {patient.queueNumber || index + 1}
                      </div>

                      {/* Patient Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">
                            {patient.name}
                          </h3>
                          <Badge variant="outline" className={getStatusColor(patient.displayStatus)}>
                            {patient.displayStatus === 'waiting' ? 'Waiting' :
                            patient.displayStatus === 'in-consultation' ? 'Inside' : 'Done'}
                          </Badge>
                          
                          {/* VISIT TYPE BADGE */}
                          {patient.isFollowup ? (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              Follow-up
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              New
                            </Badge>
                          )}
                          
                          {/* Previous visit count */}
                          {patient.isFollowup && patient.previousVisitCount > 0 && (
                            <Badge variant="outline" className="text-xs">
                              <History className="w-3 h-3 mr-1" />
                              {patient.previousVisitCount} visits
                            </Badge>
                          )}
                          
                          {/* ID Status Badge */}
                          <Badge 
                            variant={patient.patientId ? "default" : "destructive"} 
                            className="text-xs"
                          >
                            {patient.patientId ? 'Has ID' : 'NO ID'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {patient.age}y, {patient.gender}
                          </span>
                          {patient.phone && patient.phone !== 'N/A' && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {patient.phone}
                            </span>
                          )}
                          {patient.uhid && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                              UHID: {patient.uhid}
                            </span>
                          )}
                          {/* DEBUG: Show patient ID */}
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                            ID: {patient.patientId ? patient.patientId.substring(0, 10) + '...' : 'NOT FOUND'}
                          </span>
                        </div>
                        {patient.chiefComplaint && patient.chiefComplaint !== 'Not specified' && (
                          <p className="text-sm text-muted-foreground mt-1 truncate">
                            {patient.chiefComplaint}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        {patient.displayStatus !== 'completed' && (
                          <>
                            <Button
                              variant="neu"
                              size="icon"
                              onClick={() => callPatient(patient)}
                              disabled={speakingId === patient.id || patient.displayStatus === 'completed'}
                              className={speakingId === patient.id ? 'animate-pulse' : ''}
                              title="Call Patient"
                            >
                              <Volume2 className="w-4 h-4" />
                            </Button>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {/* ✅ Write Prescription with warning if no ID */}
                                <DropdownMenuItem 
                                  onClick={() => handleWritePrescription(patient)}
                                  disabled={!patient.patientId}
                                  className={!patient.patientId ? 'text-destructive' : ''}
                                >
                                  <FileText className="w-4 h-4 mr-2" />
                                  Write Prescription
                                  {!patient.patientId && (
                                    <span className="ml-2 text-xs">(No ID)</span>
                                  )}
                                </DropdownMenuItem>
                                {patient.displayStatus === 'waiting' && (
                                  <DropdownMenuItem 
                                    onClick={() => markStatus(patient, 'in-consultation')}
                                  >
                                    <Stethoscope className="w-4 h-4 mr-2" />
                                    Mark Inside
                                  </DropdownMenuItem>
                                )}
                                {patient.displayStatus !== 'completed' && (
                                  <DropdownMenuItem 
                                    onClick={() => markStatus(patient, 'completed')}
                                  >
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    Mark Done
                                  </DropdownMenuItem>
                                )}
                                {patient.phone && patient.phone !== 'N/A' && (
                                  <DropdownMenuItem>
                                    <MessageCircle className="w-4 h-4 mr-2" />
                                    WhatsApp
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={() => handleRemove(patient)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Remove
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



