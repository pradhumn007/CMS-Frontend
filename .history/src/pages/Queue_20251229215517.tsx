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
import { appointmentService, patientService } from '@/services/api';

export default function Queue() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { updatePatient } = useAppStore();
  
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [queueData, setQueueData] = useState<any[]>([]);

  // ✅ Load queue with patient details
  useEffect(() => {
    const loadQueue = async () => {
      try {
        setLoading(true);
        
        // ✅ CHANGE 1: Use getAllTodayAppointments instead of getQueue
        const appointmentsResponse = await appointmentService.getAllTodayAppointments();
        console.log('All Appointments:', appointmentsResponse);
        
        if (!appointmentsResponse.success || !Array.isArray(appointmentsResponse.data)) {
          toast({
            title: 'Warning',
            description: 'No appointments found',
            variant: 'default',
          });
          return;
        }
        
        // ✅ If backend populates patientId, use this simplified version:
        const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
          const patientData = appointment.patientId || {};
          
          return {
            id: appointment._id,
            appointmentId: appointment._id,
            queueNumber: appointment.queueNumber,
            status: appointment.status,
            visitType: appointment.visitType,
            
            // Patient data
            name: patientData.name || `Patient (${appointment.uhid})`,
            patientName: patientData.name || `Patient (${appointment.uhid})`,
            age: patientData.age || 0,
            gender: patientData.gender || patientData.sex || 'male',
            phone: patientData.phone || patientData.mobile || 'N/A',
            uhid: appointment.uhid,
            chiefComplaint: patientData.chiefComplaint || 'Not specified',
            
            // Status conversion for UI
            displayStatus: appointment.status === 'walkin' ? 'waiting' : 
                         appointment.status === 'consulting' ? 'in-consultation' : 
                         'completed'
          };
        });
        
        console.log('Enriched Queue:', enrichedQueue);
        setQueueData(enrichedQueue);
        
      } catch (error: any) {
        console.error('Error loading queue:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load queue',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadQueue();
  }, [toast]);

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
      
      // ✅ CHANGE 2: Mark as completed instead of removing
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
      
      // ✅ CHANGE 3: Use getAllTodayAppointments in refresh too
      const appointmentsResponse = await appointmentService.getAllTodayAppointments();
      
      if (appointmentsResponse.success && Array.isArray(appointmentsResponse.data)) {
        const enrichedQueue = appointmentsResponse.data.map((appointment: any) => {
          const patientData = appointment.patientId || {};
          
          return {
            id: appointment._id,
            appointmentId: appointment._id,
            queueNumber: appointment.queueNumber,
            status: appointment.status,
            visitType: appointment.visitType,
            name: patientData.name || `Patient (${appointment.uhid})`,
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Patient Queue</h1>
          <p className="text-muted-foreground mt-1">
            {waitingCount} waiting • {inConsultationCount} in consultation • {completedCount} completed
          </p>
        </div>
        <div className="flex gap-2">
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

      {/* Queue Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Waiting', count: waitingCount, color: 'warning' },
          { label: 'In Consultation', count: inConsultationCount, color: 'success' },
          { label: 'Completed', count: completedCount, color: 'muted' },
        ].map((stat) => (
          <Card key={stat.label} className="bg-card shadow-neu-sm border-0">
            <CardContent className="p-4 text-center">
              <p className={`text-3xl font-bold ${
                stat.color === 'warning' ? 'text-warning' :
                stat.color === 'success' ? 'text-success' : 'text-muted-foreground'
              }`}>
                {stat.count}
              </p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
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
          <Badge variant="outline">
            {queueData.length} Patients
          </Badge>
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
                {queueData.map((patient, index) => (
                  <motion.div
                    key={patient.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className={`p-4 rounded-xl bg-secondary transition-all ${
                      patient.displayStatus === 'in-consultation' ? 'ring-2 ring-success' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Queue Number */}
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
                          patient.displayStatus === 'in-consultation'
                            ? 'gradient-success text-success-foreground animate-pulse-glow'
                            : patient.displayStatus === 'completed'
                            ? 'bg-muted text-muted-foreground'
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
                          {patient.visitType && (
                            <Badge variant="secondary" className="text-xs">
                              {patient.visitType}
                            </Badge>
                          )}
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
                        </div>
                        {patient.chiefComplaint && patient.chiefComplaint !== 'Not specified' && (
                          <p className="text-sm text-muted-foreground mt-1 truncate">
                            {patient.chiefComplaint}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="neu"
                          size="icon"
                          onClick={() => callPatient(patient)}
                          disabled={speakingId === patient.id || patient.displayStatus === 'completed'}
                          className={speakingId === patient.id ? 'animate-pulse' : ''}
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
                            <DropdownMenuItem 
                              onClick={() => navigate(`/dashboard/prescription/${patient.uhid || patient.id}`)}
                            >
                              <FileText className="w-4 h-4 mr-2" />
                              Write Prescription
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