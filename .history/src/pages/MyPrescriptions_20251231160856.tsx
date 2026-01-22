import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  Search,
  Filter,
  FileText,
  Calendar,
  User,
  Pill,
  Printer,
  Eye,
  Download,
  Stethoscope,
  History,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/stores/useAppStore';
import { prescriptionService } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export default function MyPrescriptions() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { prescriptions: localPrescriptions } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [loading, setLoading] = useState(false);
  const [backendPrescriptions, setBackendPrescriptions] = useState<any[]>([]);

  // Load prescriptions from backend
  useEffect(() => {
    const loadPrescriptions = async () => {
      try {
        setLoading(true);
        const response = await prescriptionService.getTodayPrescriptions();
        console.log('📊 Today prescriptions response:', response); // Debug log
        
        // ✅ FIXED: Use response.prescriptions instead of response.data
        if (response.success && Array.isArray(response.prescriptions)) {
          const formattedPrescriptions = response.prescriptions.map((prescription: any) => {
            let patientName = '';
            let patientId = '';
            let uhid = prescription.uhid || '';
            
            // ✅ FIXED: Check patientInfo field (new response format)
            if (prescription.patientInfo && typeof prescription.patientInfo === 'object') {
              patientName = prescription.patientInfo.name || `Patient (${uhid})`;
              patientId = prescription.patientInfo._id || prescription.patientId || '';
            } 
            // ✅ Check old format (patientId as object)
            else if (prescription.patientId && typeof prescription.patientId === 'object') {
              patientName = prescription.patientId.name || `Patient (${uhid})`;
              patientId = prescription.patientId._id || '';
            } 
            // ✅ Check if patientId is string
            else if (typeof prescription.patientId === 'string') {
              patientName = `Patient (${uhid || prescription.patientId})`;
              patientId = prescription.patientId;
            } 
            // ✅ Fallback
            else {
              patientName = `Patient (${uhid || 'Unknown'})`;
              patientId = prescription.patientId || '';
            }
            
            return {
              id: prescription._id || prescription.id,
              patientId: patientId,
              patientName: patientName,
              uhid: uhid,
              diagnosis: prescription.diagnosis || [],
              medicines: prescription.medicines || [],
              createdAt: prescription.createdAt,
              followUpDate: prescription.followUpDate,
              consultationFee: prescription.consultationFee,
              totalAmount: prescription.totalAmount,
              isCompleted: prescription.isCompleted
            };
          });
          
          setBackendPrescriptions(formattedPrescriptions);
        } else {
          console.log('⚠️ No prescriptions array in response:', response);
          setBackendPrescriptions([]);
        }
      } catch (error) {
        console.error('Error loading prescriptions:', error);
        toast({
          title: 'Error',
          description: 'Failed to load prescriptions',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadPrescriptions();
  }, [toast]);

  // Use backend prescriptions
  const allPrescriptions = backendPrescriptions.length > 0 ? backendPrescriptions : localPrescriptions;

  const filteredPrescriptions = allPrescriptions.filter((p) => {
    const matchesSearch =
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diagnosis.some((d: string) => d.toLowerCase().includes(searchQuery.toLowerCase()));

    const now = new Date();
    const prescriptionDate = new Date(p.createdAt);
    
    switch (filterPeriod) {
      case 'today':
        return matchesSearch && prescriptionDate.toDateString() === now.toDateString();
      case 'week': {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return matchesSearch && prescriptionDate >= weekAgo;
      }
      case 'month': {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return matchesSearch && prescriptionDate >= monthAgo;
      }
      default:
        return matchesSearch;
    }
  });

  // Add refresh function
  const refreshPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await prescriptionService.getTodayPrescriptions();
      console.log('🔄 Refresh response:', response);
      
      // ✅ FIXED: Use response.prescriptions
      if (response.success && Array.isArray(response.prescriptions)) {
        const formattedPrescriptions = response.prescriptions.map((prescription: any) => {
          let patientName = '';
          let patientId = '';
          let uhid = prescription.uhid || '';
          
          if (prescription.patientInfo && typeof prescription.patientInfo === 'object') {
            patientName = prescription.patientInfo.name || `Patient (${uhid})`;
            patientId = prescription.patientInfo._id || prescription.patientId || '';
          } else if (prescription.patientId && typeof prescription.patientId === 'object') {
            patientName = prescription.patientId.name || `Patient (${uhid})`;
            patientId = prescription.patientId._id || '';
          } else if (typeof prescription.patientId === 'string') {
            patientName = `Patient (${uhid || prescription.patientId})`;
            patientId = prescription.patientId;
          } else {
            patientName = `Patient (${uhid || 'Unknown'})`;
            patientId = prescription.patientId || '';
          }
          
          return {
            id: prescription._id,
            patientName: patientName,
            diagnosis: prescription.diagnosis || [],
            medicines: prescription.medicines || [],
            createdAt: prescription.createdAt,
            patientId: patientId,
            uhid: uhid
          };
        });
        
        setBackendPrescriptions(formattedPrescriptions);
        toast({
          title: 'Refreshed',
          description: `Loaded ${formattedPrescriptions.length} prescriptions`,
        });
      } else {
        setBackendPrescriptions([]);
        toast({
          title: 'Info',
          description: 'No prescriptions found',
          variant: 'default',
        });
      }
    } catch (error) {
      console.error('Error refreshing:', error);
      toast({
        title: 'Error',
        description: 'Failed to refresh prescriptions',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Add debug button to see actual response
  const debugResponse = async () => {
    try {
      const response = await prescriptionService.getTodayPrescriptions();
      console.log('🐛 DEBUG Full Response:', response);
      console.log('🐛 Response keys:', Object.keys(response));
      console.log('🐛 Response type:', typeof response);
      console.log('🐛 Prescriptions array:', response.prescriptions);
      console.log('🐛 Prescriptions count:', response.prescriptions?.length);
      
      toast({
        title: 'Debug Info',
        description: `Response has ${response.prescriptions?.length || 0} prescriptions`,
        variant: 'default',
      });
    } catch (error) {
      console.error('Debug error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Prescriptions</h1>
          <p className="text-muted-foreground mt-1">
            {allPrescriptions.length} total prescriptions • {filteredPrescriptions.length} filtered
          </p>
        </div>
        <div className="flex gap-2">
          {/* ✅ Debug button */}
          <Button variant="outline" onClick={debugResponse}>
            🐛 Debug
          </Button>
          <Button variant="outline" onClick={refreshPrescriptions} disabled={loading}>
            <Download className={`w-5 h-5 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
          <Button variant="neu">
            <Download className="w-5 h-5 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-muted-foreground">Loading prescriptions...</p>
        </div>
      )}

      {/* Filters */}
      {!loading && (
        <Card className="bg-card shadow-neu-sm border-0">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by patient name or diagnosis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 bg-secondary border-0 shadow-neu-inset rounded-xl"
                />
              </div>
              <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                <SelectTrigger className="w-full sm:w-40 h-10 bg-secondary border-0 shadow-neu-inset rounded-xl">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Prescriptions List */}
      {!loading && filteredPrescriptions.length === 0 ? (
        <Card className="bg-card shadow-neu-md border-0">
          <CardContent className="py-12 text-center">
            <Stethoscope className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {searchQuery || filterPeriod !== 'all' ? 'No prescriptions found' : 'No prescriptions yet'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery || filterPeriod !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Write your first prescription to get started'}
            </p>
            <Button variant="hero" onClick={() => navigate('/dashboard/queue')}>
              <FileText className="w-5 h-5 mr-2" />
              Go to Queue
            </Button>
          </CardContent>
        </Card>
      ) : (
        !loading && (
          <div className="grid gap-4">
            {filteredPrescriptions.map((prescription, index) => (
              <motion.div
                key={prescription.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-card shadow-neu-sm border-0 hover:shadow-neu-md transition-all">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Patient Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                          <User className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 
                              className="font-semibold text-foreground cursor-pointer hover:text-primary transition-colors"
                              onClick={() => {
                                if (prescription.patientId) {
                                  navigate(`/dashboard/patient/${prescription.patientId}/history`);
                                } else {
                                  toast({
                                    title: 'Info',
                                    description: 'Patient history not available',
                                    variant: 'default',
                                  });
                                }
                              }}
                              title="Click to view patient history"
                            >
                              {prescription.patientName}
                            </h3>
                            <Badge variant="outline" className="text-xs">
                              {prescription.uhid}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{format(new Date(prescription.createdAt), 'PPp')}</span>
                          </div>
                        </div>
                      </div>

                      {/* Diagnosis */}
                      <div className="flex-1">
                        <div className="flex flex-wrap gap-1">
                          {prescription.diagnosis.slice(0, 3).map((d: string, idx: number) => (
                            <Badge key={`${d}-${idx}`} variant="secondary" className="text-xs">
                              {d}
                            </Badge>
                          ))}
                          {prescription.diagnosis.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{prescription.diagnosis.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Medicines Count */}
                      <div className="flex items-center gap-2 text-sm">
                        <Pill className="w-4 h-4 text-primary" />
                        <span>{prescription.medicines?.length || 0} medicines</span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            if (prescription.patientId) {
                              navigate(`/dashboard/patient/${prescription.patientId}/history`);
                            } else {
                              toast({
                                title: 'Info',
                                description: 'Patient history not available',
                                variant: 'default',
                              });
                            }
                          }}
                          title="View Patient History"
                        >
                          <History className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            const printWindow = window.open('', '_blank');
                            if (printWindow) {
                              printWindow.document.write(`
                                <html>
                                  <head>
                                    <title>Prescription - ${prescription.patientName}</title>
                                    <style>
                                      body { font-family: Arial, sans-serif; padding: 20px; }
                                      h1 { color: #1E3A8A; }
                                      .header { border-bottom: 2px solid #1E3A8A; padding-bottom: 10px; margin-bottom: 20px; }
                                      .section { margin-bottom: 15px; }
                                      .label { font-weight: bold; color: #666; }
                                      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                                      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                                      th { background: #f5f5f5; }
                                    </style>
                                  </head>
                                  <body>
                                    <div class="header">
                                      <h1>🦴 OrthoClinic Prescription</h1>
                                      <p>Date: ${format(new Date(prescription.createdAt), 'PPp')}</p>
                                    </div>
                                    <div class="section">
                                      <p class="label">Patient Name:</p>
                                      <p>${prescription.patientName}</p>
                                    </div>
                                    <div class="section">
                                      <p class="label">Patient UHID:</p>
                                      <p>${prescription.uhid || 'N/A'}</p>
                                    </div>
                                    <div class="section">
                                      <p class="label">Diagnosis:</p>
                                      <p>${prescription.diagnosis.join(', ')}</p>
                                    </div>
                                    <div class="section">
                                      <p class="label">Medicines:</p>
                                      <table>
                                        <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr>
                                        ${(prescription.medicines || []).map((m: any) => `<tr><td>${m.name}</td><td>${m.dosage}</td><td>${m.frequency}</td><td>${m.duration}</td></tr>`).join('')}
                                      </table>
                                    </div>
                                    ${prescription.followUpDate ? `<div class="section"><p class="label">Follow-up:</p><p>${new Date(prescription.followUpDate).toLocaleDateString('en-IN')}</p></div>` : ''}
                                    ${prescription.consultationFee ? `<div class="section"><p class="label">Consultation Fee:</p><p>₹${prescription.consultationFee}</p></div>` : ''}
                                  </body>
                                </html>
                              `);
                              printWindow.document.close();
                              printWindow.print();
                            }
                          }}
                          title="Print Prescription"
                        >
                          <Printer className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )
      )}
    </div>
  );
}