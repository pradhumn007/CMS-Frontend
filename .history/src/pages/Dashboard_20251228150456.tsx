import { motion } from 'framer-motion';
import { Users, Clock, FileText, TrendingUp, UserPlus, Calendar, Activity, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/stores/useAppStore';
import { useNavigate } from 'react-router-dom';

const statsCards = [
  { icon: Users, label: 'Today\'s Patients', value: '12', trend: '+3', color: 'primary' },
  { icon: Clock, label: 'Waiting in Queue', value: '5', trend: '-2', color: 'warning' },
  { icon: FileText, label: 'Prescriptions', value: '28', trend: '+8', color: 'success' },
  { icon: TrendingUp, label: 'Revenue', value: '₹15,400', trend: '+12%', color: 'accent' },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { doctor, queue, patients, prescriptions } = useAppStore();

  const todayPatients = patients.filter(p => {
    const today = new Date();
    const patientDate = new Date(p.createdAt);
    return patientDate.toDateString() === today.toDateString();
  });

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {doctor?.name?.split(' ')[1] || 'Doctor'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening at {doctor?.clinicName || 'your clinic'} today
          </p>
        </div>
        <Button variant="hero" size="lg" onClick={() => navigate('/dashboard/register-patient')}>
          <UserPlus className="w-5 h-5 mr-2" />
          New Patient
        </Button>
      </div>

      {/* Stats Cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          let displayValue = stat.value;
          
          // Update with real data
          if (stat.label === 'Waiting in Queue') displayValue = queue.length.toString();
          if (stat.label === 'Today\'s Patients') displayValue = todayPatients.length.toString();
          if (stat.label === 'Prescriptions') displayValue = prescriptions.length.toString();
          
          return (
            <motion.div key={stat.label} variants={item}>
              <Card className="bg-card shadow-neu-md hover:shadow-neu-lg transition-all duration-300 border-0 overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      stat.color === 'primary' ? 'gradient-primary' :
                      stat.color === 'success' ? 'gradient-success' :
                      stat.color === 'warning' ? 'bg-warning' : 'bg-accent'
                    }`}>
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      stat.trend.startsWith('+') ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                    }`}>
                      {stat.trend}
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="text-3xl font-bold text-foreground">{displayValue}</p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div variants={item} initial="hidden" animate="show">
          <Card className="bg-card shadow-neu-md border-0 h-full">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: UserPlus, label: 'Register Patient', path: '/dashboard/register-patient', color: 'primary' },
                { icon: FileText, label: 'Write Prescription', path: '/dashboard/prescriptions', color: 'success' },
                { icon: Calendar, label: 'View Queue', path: '/dashboard/queue', color: 'warning' },
                { icon: Activity, label: 'View Reports', path: '/dashboard/reports', color: 'accent' },
              ].map((action) => (
                <Button
                  key={action.label}
                  variant="neu"
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => navigate(action.path)}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    action.color === 'primary' ? 'gradient-primary' :
                    action.color === 'success' ? 'gradient-success' :
                    action.color === 'warning' ? 'bg-warning' : 'bg-accent'
                  }`}>
                    <action.icon className="w-4 h-4 text-primary-foreground" />
                  </div>
                  {action.label}
                </Button>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Current Queue */}
        <motion.div variants={item} initial="hidden" animate="show" className="lg:col-span-2">
          <Card className="bg-card shadow-neu-md border-0 h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">Current Queue</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/queue')}>
                View All
              </Button>
            </CardHeader>
            <CardContent>
              {queue.length === 0 ? (
                <div className="text-center py-8">
                  <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No patients in queue</p>
                  <Button variant="hero" size="sm" className="mt-4" onClick={() => navigate('/dashboard/register-patient')}>
                    Add First Patient
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {queue.slice(0, 4).map((patient, index) => (
                    <div
                      key={patient.id}
                      className="flex items-center gap-4 p-4 rounded-xl bg-secondary shadow-neu-inset"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-primary-foreground ${
                        patient.status === 'in-consultation' ? 'gradient-success animate-pulse-glow' : 'gradient-primary'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{patient.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{patient.chiefComplaint}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        patient.status === 'waiting' ? 'bg-warning/10 text-warning' :
                        patient.status === 'in-consultation' ? 'bg-success/10 text-success' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {patient.status === 'waiting' ? 'Waiting' : patient.status === 'in-consultation' ? 'Inside' : 'Done'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
