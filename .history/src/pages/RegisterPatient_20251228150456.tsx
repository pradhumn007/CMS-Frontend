import { useState } from 'react';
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

const medicalHistoryOptions = [
  'Diabetes',
  'Hypertension',
  'Asthma',
  'Heart Disease',
  'Thyroid',
  'Osteoporosis',
  'Arthritis',
  'Previous Fracture',
  'Joint Replacement',
  'Spine Surgery',
  'None',
];

const commonAllergies = [
  'Penicillin',
  'Sulfa Drugs',
  'Aspirin',
  'NSAIDs',
  'Latex',
  'Iodine',
  'Local Anesthetics',
  'Metal Implants',
];

const orthopedicComplaints = [
  'Knee Pain',
  'Back Pain',
  'Shoulder Pain',
  'Hip Pain',
  'Neck Pain',
  'Ankle Pain',
  'Wrist Pain',
  'Fracture',
  'Sprain/Strain',
  'Joint Stiffness',
  'Swelling',
  'Numbness/Tingling',
];

export default function RegisterPatient() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addPatient, patients } = useAppStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [allergyInput, setAllergyInput] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '' as 'male' | 'female' | 'other' | '',
    phone: '',
    address: '',
    chiefComplaint: '',
    medicalHistory: [] as string[],
    allergies: [] as string[],
    height: '',
    weight: '',
  });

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

  const toggleMedicalHistory = (item: string) => {
    if (item === 'None') {
      setFormData({ ...formData, medicalHistory: ['None'] });
    } else {
      const current = formData.medicalHistory.filter((h) => h !== 'None');
      const exists = current.includes(item);
      setFormData({
        ...formData,
        medicalHistory: exists ? current.filter((h) => h !== item) : [...current, item],
      });
    }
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
    if (allergy && !formData.allergies.includes(allergy)) {
      setFormData({ ...formData, allergies: [...formData.allergies, allergy] });
    }
    setAllergyInput('');
  };

  const removeAllergy = (allergy: string) => {
    setFormData({
      ...formData,
      allergies: formData.allergies.filter((a) => a !== allergy),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.age || !formData.gender || !formData.phone || !formData.chiefComplaint) {
      toast({
        title: 'Missing Required Fields',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 300));

    const bmi = calculateBMI();
    
    // Add patient and get the new patient ID
    addPatient({
      name: formData.name,
      age: parseInt(formData.age),
      gender: formData.gender as 'male' | 'female' | 'other',
      phone: formData.phone,
      address: formData.address,
      chiefComplaint: formData.chiefComplaint,
      medicalHistory: formData.medicalHistory,
      allergies: formData.allergies,
      height: formData.height ? parseFloat(formData.height) : undefined,
      weight: formData.weight ? parseFloat(formData.weight) : undefined,
      bmi: bmi !== '-' ? parseFloat(bmi) : undefined,
      status: 'waiting',
    });

    // Get the newly added patient (last in the list)
    const newPatientId = useAppStore.getState().patients[useAppStore.getState().patients.length - 1]?.id;

    toast({
      title: 'Patient Registered!',
      description: `${formData.name} has been added. Opening prescription...`,
    });

    setIsLoading(false);
    
    // Auto-navigate to prescription page
    if (newPatientId) {
      navigate(`/dashboard/prescription/${newPatientId}`);
    } else {
      navigate('/dashboard/queue');
    }
  };

  const bmi = calculateBMI();
  const bmiCategory = getBMICategory(bmi);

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
                <Label htmlFor="phone">Phone Number *</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    placeholder="+91-9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="pl-11 h-11 bg-secondary border-0 shadow-neu-inset rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 md:col-span-2">
                <Label>Gender *</Label>
                <RadioGroup
                  value={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value as 'male' | 'female' | 'other' })}
                  className="flex flex-wrap gap-4"
                >
                  {['male', 'female', 'other'].map((gender) => (
                    <div key={gender} className="flex items-center space-x-2">
                      <RadioGroupItem value={gender} id={gender} />
                      <Label htmlFor={gender} className="capitalize cursor-pointer">
                        {gender}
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

          {/* Chief Complaint - Orthopedic */}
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
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {medicalHistoryOptions.map((item) => (
                  <Badge
                    key={item}
                    variant={formData.medicalHistory.includes(item) ? 'default' : 'secondary'}
                    className={`cursor-pointer py-2 px-4 transition-all ${
                      formData.medicalHistory.includes(item)
                        ? 'gradient-primary text-primary-foreground'
                        : 'hover:bg-secondary/80'
                    }`}
                    onClick={() => toggleMedicalHistory(item)}
                  >
                    {item}
                  </Badge>
                ))}
              </div>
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
                      formData.allergies.includes(allergy)
                        ? 'bg-destructive/10 border-destructive text-destructive'
                        : 'hover:bg-secondary'
                    }`}
                    onClick={() =>
                      formData.allergies.includes(allergy)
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

              {formData.allergies.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {formData.allergies.map((allergy) => (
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
            <Button type="submit" variant="hero" size="xl" className="flex-1" disabled={isLoading}>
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
