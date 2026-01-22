import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Pill,
  Plus,
  Trash2,
  Edit2,
  Search,
  RefreshCw,
  X,
  Download,
  List,
  Grid,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { masterService } from '@/services/api';

interface MedicineItem {
  _id: string;
  name: string;
  category: string;
  doctorId: string;
  createdAt: string;
  updatedAt: string;
}

const categoryColors: Record<string, string> = {
  painkiller: 'bg-red-100 text-red-800 border-red-200',
  ppi: 'bg-blue-100 text-blue-800 border-blue-200',
  calcium: 'bg-purple-100 text-purple-800 border-purple-200',
  vitamin: 'bg-green-100 text-green-800 border-green-200',
  antibiotic: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  injection: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  muscle_relaxant: 'bg-pink-100 text-pink-800 border-pink-200',
  steroid: 'bg-orange-100 text-orange-800 border-orange-200',
  antacid: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  other: 'bg-gray-100 text-gray-800 border-gray-200',
};

const categoryLabels: Record<string, string> = {
  painkiller: 'Painkiller',
  ppi: 'PPI',
  calcium: 'Calcium',
  vitamin: 'Vitamin',
  antibiotic: 'Antibiotic',
  injection: 'Injection',
  muscle_relaxant: 'Muscle Relaxant',
  steroid: 'Steroid',
  antacid: 'Antacid',
  other: 'Other',
};

export const MedicineManagement: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [medicines, setMedicines] = useState<MedicineItem[]>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<MedicineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortBy, setSortBy] = useState<'name' | 'category' | 'date'>('name');
  
  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Form states
  const [newMedicineName, setNewMedicineName] = useState('');
  const [newMedicineCategory, setNewMedicineCategory] = useState('other');
  const [editingMedicine, setEditingMedicine] = useState<MedicineItem | null>(null);
  const [medicineToDelete, setMedicineToDelete] = useState<MedicineItem | null>(null);
  
  // ✅ FIXED: Simple fetch medicines function
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      
      // ✅ Single API call to get all medicines
      const medicinesData = await masterService.getAllMedicines();
      
      if (Array.isArray(medicinesData)) {
        // Format the data properly
        const formattedMedicines = medicinesData.map((item: any) => ({
          _id: item._id || `temp-${Date.now()}-${Math.random()}`,
          name: item.name || String(item),
          category: item.category || 'other',
          doctorId: item.doctorId || 'unknown',
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: item.updatedAt || new Date().toISOString(),
        }));
        
        setMedicines(formattedMedicines);
        setFilteredMedicines(formattedMedicines);
      } else {
        // If no medicines, set empty array
        setMedicines([]);
        setFilteredMedicines([]);
      }
      
    } catch (error: any) {
      console.error('Error fetching medicines:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fetch medicines',
      });
      // Set empty arrays on error
      setMedicines([]);
      setFilteredMedicines([]);
    } finally {
      setLoading(false);
    }
  };
  
  // ✅ Filter and sort medicines
  useEffect(() => {
    let filtered = medicines;
    
    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(medicine =>
        medicine.name.toLowerCase().includes(term) ||
        categoryLabels[medicine.category]?.toLowerCase().includes(term)
      );
    }
    
    // Apply category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(medicine => medicine.category === selectedCategory);
    }
    
    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'category':
          return a.category.localeCompare(b.category);
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });
    
    setFilteredMedicines(filtered);
  }, [medicines, searchTerm, selectedCategory, sortBy]);
  
  // Fetch on mount
  useEffect(() => {
    fetchMedicines();
  }, []);
  
  // ✅ Add Medicine
  const handleAddMedicine = async () => {
    if (!newMedicineName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter medicine name',
      });
      return;
    }
    
    try {
      setLoading(true);
      
      // Check if medicine already exists
      const exists = medicines.some(
        med => med.name.toLowerCase() === newMedicineName.toLowerCase()
      );
      
      if (exists) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Medicine already exists',
        });
        setLoading(false);
        return;
      }
      
      // Add new medicine via API
      await masterService.addMedicine(newMedicineName.trim(), newMedicineCategory);
      
      // Refresh list
      await fetchMedicines();
      
      // Reset form
      setNewMedicineName('');
      setNewMedicineCategory('other');
      setIsAddDialogOpen(false);
      
      toast({
        title: 'Success',
        description: 'Medicine added successfully',
      });
      
    } catch (error: any) {
      console.error('Error adding medicine:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to add medicine',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // ✅ Edit Medicine
  const handleEditMedicine = async () => {
    if (!editingMedicine || !newMedicineName.trim()) return;
    
    try {
      setLoading(true);
      
      // Update medicine via API
      await masterService.updateMedicine(editingMedicine._id, {
        name: newMedicineName.trim(),
        category: newMedicineCategory,
      });
      
      // Refresh list
      await fetchMedicines();
      
      // Reset form
      setEditingMedicine(null);
      setNewMedicineName('');
      setNewMedicineCategory('other');
      setIsEditDialogOpen(false);
      
      toast({
        title: 'Success',
        description: 'Medicine updated successfully',
      });
      
    } catch (error: any) {
      console.error('Error updating medicine:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update medicine',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // ✅ Delete Medicine
  const handleDeleteMedicine = async () => {
    if (!medicineToDelete) return;
    
    try {
      setLoading(true);
      
      // Delete medicine via API
      await masterService.deleteMedicine(medicineToDelete._id);
      
      // Refresh list
      await fetchMedicines();
      
      // Reset state
      setMedicineToDelete(null);
      setIsDeleteDialogOpen(false);
      
      toast({
        title: 'Success',
        description: 'Medicine deleted successfully',
      });
      
    } catch (error: any) {
      console.error('Error deleting medicine:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to delete medicine',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Open edit dialog
  const openEditDialog = (medicine: MedicineItem) => {
    setEditingMedicine(medicine);
    setNewMedicineName(medicine.name);
    setNewMedicineCategory(medicine.category);
    setIsEditDialogOpen(true);
  };
  
  // Open delete dialog
  const openDeleteDialog = (medicine: MedicineItem) => {
    setMedicineToDelete(medicine);
    setIsDeleteDialogOpen(true);
  };
  
  // Export to CSV
  const handleExport = () => {
    const data = filteredMedicines.map(med => ({
      Name: med.name,
      Category: categoryLabels[med.category] || med.category,
      'Created Date': new Date(med.createdAt).toLocaleDateString(),
    }));
    
    const csvContent = [
      ['Name', 'Category', 'Created Date'],
      ...data.map(row => [row.Name, row.Category, row['Created Date']])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medicines.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Exported',
      description: 'Medicines exported to CSV',
    });
  };
  
  // Get category statistics
  const getCategoryStats = () => {
    const stats: Record<string, number> = {};
    medicines.forEach(med => {
      stats[med.category] = (stats[med.category] || 0) + 1;
    });
    return stats;
  };
  
  const categoryStats = getCategoryStats();
  
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <Card className="mb-6 border shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Pill className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold">Medicine Management</CardTitle>
                  <CardDescription>
                    Manage your medicine database
                  </CardDescription>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchMedicines}
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                
                <Button
                  onClick={() => setIsAddDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Medicine
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
        
        {/* Stats and Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          {/* Stats Card */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Medicines</span>
                  <Badge variant="outline" className="text-lg font-semibold">
                    {medicines.length}
                  </Badge>
                </div>
                <Separator />
                <div className="space-y-2">
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    categoryStats[key] > 0 && (
                      <div key={key} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full border" 
                            style={{ 
                              backgroundColor: categoryColors[key]?.split(' ')[0].replace('bg-', ''),
                              borderColor: categoryColors[key]?.split(' ')[2]?.replace('border-', '')
                            }}
                          ></div>
                          <span>{label}</span>
                        </span>
                        <span className="font-medium">{categoryStats[key] || 0}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Main Content */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle>All Medicines</CardTitle>
                
                <div className="flex flex-col md:flex-row gap-3">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search medicines..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full md:w-64"
                    />
                    {searchTerm && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                        onClick={() => setSearchTerm('')}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  
                  {/* Filters */}
                  <div className="flex items-center gap-2">
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {Object.entries(categoryLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="category">Category</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <div className="flex border rounded-md">
                      <Button
                        variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                        size="sm"
                        className="rounded-r-none"
                        onClick={() => setViewMode('list')}
                      >
                        <List className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                        size="sm"
                        className="rounded-l-none border-l"
                        onClick={() => setViewMode('grid')}
                      >
                        <Grid className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : filteredMedicines.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <Pill className="h-12 w-12 mb-4 opacity-20" />
                  <p className="text-lg">No medicines found</p>
                  <p className="text-sm">Add your first medicine to get started</p>
                </div>
              ) : viewMode === 'list' ? (
                // List View
                <ScrollArea className="h-[500px] rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Created Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMedicines.map((medicine) => (
                        <TableRow key={medicine._id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              <Pill className="h-4 w-4 text-gray-400" />
                              {medicine.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`${categoryColors[medicine.category] || categoryColors.other}`}
                            >
                              {categoryLabels[medicine.category] || medicine.category}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(medicine.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditDialog(medicine)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => openDeleteDialog(medicine)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              ) : (
                // Grid View
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMedicines.map((medicine) => (
                    <Card key={medicine._id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="p-2 bg-blue-50 rounded-lg">
                            <Pill className="h-5 w-5 text-blue-600" />
                          </div>
                          <Badge
                            variant="outline"
                            className={`${categoryColors[medicine.category] || categoryColors.other}`}
                          >
                            {categoryLabels[medicine.category] || medicine.category}
                          </Badge>
                        </div>
                        
                        <h3 className="font-semibold text-lg mb-2">{medicine.name}</h3>
                        
                        <div className="text-sm text-gray-500 mb-4">
                          Added on {new Date(medicine.createdAt).toLocaleDateString()}
                        </div>
                        
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(medicine)}
                          >
                            <Edit2 className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => openDeleteDialog(medicine)}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
            
            {/* Export Button */}
            {filteredMedicines.length > 0 && (
              <div className="px-6 pb-6">
                <Button variant="outline" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Export to CSV
                </Button>
              </div>
            )}
          </Card>
        </div>
        
        {/* Add Medicine Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add New Medicine
              </DialogTitle>
              <DialogDescription>
                Add a new medicine to your database
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Medicine Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter medicine name"
                  value={newMedicineName}
                  onChange={(e) => setNewMedicineName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddMedicine();
                  }}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newMedicineCategory}
                  onValueChange={setNewMedicineCategory}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  setNewMedicineName('');
                  setNewMedicineCategory('other');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAddMedicine} disabled={loading || !newMedicineName.trim()}>
                {loading ? 'Adding...' : 'Add Medicine'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Edit Medicine Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Edit2 className="h-5 w-5" />
                Edit Medicine
              </DialogTitle>
              <DialogDescription>
                Update medicine details
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Medicine Name *</Label>
                <Input
                  id="edit-name"
                  placeholder="Enter medicine name"
                  value={newMedicineName}
                  onChange={(e) => setNewMedicineName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleEditMedicine();
                  }}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={newMedicineCategory}
                  onValueChange={setNewMedicineCategory}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditingMedicine(null);
                  setNewMedicineName('');
                  setNewMedicineCategory('other');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleEditMedicine} disabled={loading || !newMedicineName.trim()}>
                {loading ? 'Updating...' : 'Update Medicine'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                <Trash2 className="h-5 w-5" />
                Delete Medicine
              </AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "
                <span className="font-semibold">{medicineToDelete?.name}</span>"?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteMedicine}
                className="bg-red-600 hover:bg-red-700"
                disabled={loading}
              >
                {loading ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </motion.div>
    </div>
  );
};

export default MedicineManagement;