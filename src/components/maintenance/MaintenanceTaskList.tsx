
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  DialogContent, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  Dialog,
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  MaintenanceTaskProps, 
  MaintenanceTaskCreateInput,
  createMaintenanceTask,
  updateMaintenanceTask,
  getMaintenanceStatusOptions 
} from '@/lib/api/maintenance';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Plus, Edit2, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface MaintenanceTaskListProps {
  requestId: string;
  tasks: MaintenanceTaskProps[];
  isLoading: boolean;
  onTaskChange: () => void;
}

const MaintenanceTaskList: React.FC<MaintenanceTaskListProps> = ({
  requestId,
  tasks,
  isLoading,
  onTaskChange
}) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<MaintenanceTaskProps | null>(null);
  const [formData, setFormData] = useState<Partial<MaintenanceTaskCreateInput>>({
    request_id: requestId,
    status: 'Nouveau',
    assigned_to: '',
    scheduled_date: null,
    completion_date: null,
    cost: null,
    notes: ''
  });

  const statusOptions = getMaintenanceStatusOptions();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (name: string, date: Date | undefined) => {
    if (date) {
      setFormData({ ...formData, [name]: format(date, 'yyyy-MM-dd') });
    } else {
      setFormData({ ...formData, [name]: null });
    }
  };

  const handleCostChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : null;
    setFormData({ ...formData, cost: value });
  };

  const resetForm = () => {
    setFormData({
      request_id: requestId,
      status: 'Nouveau',
      assigned_to: '',
      scheduled_date: null,
      completion_date: null,
      cost: null,
      notes: ''
    });
    setCurrentTask(null);
  };

  const handleAddTask = async () => {
    try {
      await createMaintenanceTask({
        ...formData,
        request_id: requestId
      } as MaintenanceTaskCreateInput);
      onTaskChange();
      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleEditTask = async () => {
    if (!currentTask) return;
    
    try {
      await updateMaintenanceTask(currentTask.id, formData);
      onTaskChange();
      setIsEditDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const openEditDialog = (task: MaintenanceTaskProps) => {
    setCurrentTask(task);
    setFormData({
      request_id: task.request_id,
      status: task.status,
      assigned_to: task.assigned_to || '',
      scheduled_date: task.scheduled_date,
      completion_date: task.completion_date,
      cost: task.cost,
      notes: task.notes || ''
    });
    setIsEditDialogOpen(true);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Non planifié';
    return format(new Date(dateString), 'PPP', { locale: fr });
  };

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Tâches</h3>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une tâche
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Ajouter une tâche</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Statut
                      </label>
                      <Select
                        value={formData.status || 'Nouveau'}
                        onValueChange={(value) => handleSelectChange('status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un statut" />
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Coût (€)
                      </label>
                      <Input
                        type="number"
                        name="cost"
                        placeholder="0.00"
                        value={formData.cost === null ? '' : formData.cost}
                        onChange={handleCostChange}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Assigné à
                    </label>
                    <Input
                      name="assigned_to"
                      placeholder="Nom de la personne assignée"
                      value={formData.assigned_to || ''}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date planifiée
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !formData.scheduled_date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.scheduled_date ? 
                              formatDate(formData.scheduled_date) : 
                              <span>Sélectionner une date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.scheduled_date ? new Date(formData.scheduled_date) : undefined}
                            onSelect={(date) => handleDateChange('scheduled_date', date)}
                            initialFocus
                            locale={fr}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date de finalisation
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !formData.completion_date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.completion_date ? 
                              formatDate(formData.completion_date) : 
                              <span>Sélectionner une date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.completion_date ? new Date(formData.completion_date) : undefined}
                            onSelect={(date) => handleDateChange('completion_date', date)}
                            initialFocus
                            locale={fr}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Notes
                    </label>
                    <Textarea
                      name="notes"
                      placeholder="Détails supplémentaires sur la tâche"
                      rows={3}
                      value={formData.notes || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" onClick={resetForm}>
                      Annuler
                    </Button>
                  </DialogClose>
                  <Button type="button" onClick={handleAddTask}>
                    Ajouter
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Statut</TableHead>
                  <TableHead>Assigné à</TableHead>
                  <TableHead>Date planifiée</TableHead>
                  <TableHead className="hidden md:table-cell">Date de finalisation</TableHead>
                  <TableHead className="hidden md:table-cell">Coût</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : tasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">
                      Aucune tâche associée à cette demande
                    </TableCell>
                  </TableRow>
                ) : (
                  tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>
                        <Badge className={
                          task.status === 'Nouveau' ? 'bg-blue-100 text-blue-800' :
                          task.status === 'En cours' ? 'bg-yellow-100 text-yellow-800' :
                          task.status === 'En attente' ? 'bg-purple-100 text-purple-800' :
                          task.status === 'Terminé' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }>
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {task.assigned_to || 'Non assigné'}
                      </TableCell>
                      <TableCell>
                        {formatDate(task.scheduled_date)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {formatDate(task.completion_date)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {task.cost ? `${task.cost}€` : 'Non spécifié'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openEditDialog(task)}
                          >
                            <Edit2 className="h-4 w-4" />
                            <span className="sr-only">Modifier</span>
                          </Button>
                          {task.status !== 'Terminé' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                updateMaintenanceTask(task.id, { 
                                  status: 'Terminé',
                                  completion_date: format(new Date(), 'yyyy-MM-dd')
                                }).then(() => onTaskChange());
                              }}
                            >
                              <Check className="h-4 w-4" />
                              <span className="sr-only">Marquer terminé</span>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Modifier la tâche</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Statut
                </label>
                <Select
                  value={formData.status || 'Nouveau'}
                  onValueChange={(value) => handleSelectChange('status', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un statut" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Coût (€)
                </label>
                <Input
                  type="number"
                  name="cost"
                  placeholder="0.00"
                  value={formData.cost === null ? '' : formData.cost}
                  onChange={handleCostChange}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Assigné à
              </label>
              <Input
                name="assigned_to"
                placeholder="Nom de la personne assignée"
                value={formData.assigned_to || ''}
                onChange={handleInputChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Date planifiée
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.scheduled_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.scheduled_date ? 
                        formatDate(formData.scheduled_date) : 
                        <span>Sélectionner une date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.scheduled_date ? new Date(formData.scheduled_date) : undefined}
                      onSelect={(date) => handleDateChange('scheduled_date', date)}
                      initialFocus
                      locale={fr}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Date de finalisation
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.completion_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.completion_date ? 
                        formatDate(formData.completion_date) : 
                        <span>Sélectionner une date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.completion_date ? new Date(formData.completion_date) : undefined}
                      onSelect={(date) => handleDateChange('completion_date', date)}
                      initialFocus
                      locale={fr}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Notes
              </label>
              <Textarea
                name="notes"
                placeholder="Détails supplémentaires sur la tâche"
                rows={3}
                value={formData.notes || ''}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onClick={resetForm}>
                Annuler
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleEditTask}>
              Mettre à jour
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MaintenanceTaskList;
