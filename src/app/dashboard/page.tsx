
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useTaskManager } from '@/hooks/use-task-manager';
import { TaskList } from '@/components/task-list';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import type { Priority, Status } from '@/lib/types';
import { PRIORITIES, STATUSES } from '@/lib/types';
import { Loader2, FilterX, Search, CalendarIcon, Filter, SortAsc, SortDesc } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { isPast, isToday, parseISO, format, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { AdBanner } from '@/components/ad-banner';

export default function DashboardPage() {
  const { tasks, isLoading, deleteTask, toggleTaskStatus: hookToggleTaskStatus } = useTaskManager();
  const { toast } = useToast();

  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all');
  const [filterDate, setFilterDate] = useState<Date | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc'); // 'desc' for newest first
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);


  // Notification effect for due dates
  useEffect(() => {
    if (!isLoading && tasks.length > 0) {
      tasks.forEach(task => {
        if (task.dueDate && task.status !== 'completed') {
          const dueDate = parseISO(task.dueDate);
          if (isToday(dueDate)) {
            toast({
              title: 'Напоминание о задаче',
              description: `Задача "${task.title}" должна быть выполнена сегодня!`,
              variant: 'default',
            });
          } else if (isPast(dueDate) && !isToday(dueDate)) {
             toast({
              title: 'Просроченная задача',
              description: `Задача "${task.title}" просрочена!`,
              variant: 'destructive',
            });
          }
        }
      });
    }
  }, [isLoading, tasks, toast]);

  const handleDeleteRequest = (id: string) => {
    setTaskToDelete(id);
    setShowDeleteConfirmation(true);
  };

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete);
      setTaskToDelete(null);
    }
    setShowDeleteConfirmation(false);
    // toast({ // This was removed as per user request "Убери уведомление о удалении задачи"
    //   title: 'Задача удалена',
    //   description: 'Выбранная задача была успешно удалена.',
    // });
  };

  const handleToggleStatus = (taskId: string, newStatus?: Status) => {
    const task = tasks.find(t => t.id === taskId);
    const finalStatus = newStatus || (task?.status === 'pending' ? 'in-progress' : 'completed');

    hookToggleTaskStatus(taskId, finalStatus);

    // if (finalStatus === 'completed') { // This was removed earlier
    //   toast({
    //     title: 'Задача завершена и удалена',
    //     description: `Задача "\${task?.title}" была отмечена как выполненная и удалена.`,
    //   });
    // }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
      const matchesDate = !filterDate || (task.dueDate && isSameDay(parseISO(task.dueDate), filterDate));
      return matchesSearch && matchesPriority && matchesStatus && matchesDate;
    }).sort((a, b) => {
      // Sort by updatedAt
      if (sortOrder === 'asc') {
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      } else {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });
  }, [tasks, searchTerm, filterPriority, filterStatus, filterDate, sortOrder]);

  const resetFilters = () => {
    setSearchTerm('');
    setFilterPriority('all');
    setFilterStatus('all');
    setFilterDate(null);
  };

  const toggleSortOrder = () => {
    setSortOrder(prevOrder => (prevOrder === 'asc' ? 'desc' : 'asc'));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Загрузка задач...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-start items-center mb-4">
        <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Фильтры
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Настроить фильтры</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4">
              <div>
                <label htmlFor="search-dialog" className="block text-sm font-medium text-foreground mb-1">Поиск задач</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="search-dialog"
                    type="text"
                    placeholder="Введите название или описание..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="filterPriority-dialog" className="block text-sm font-medium text-foreground mb-1">Приоритет</label>
                <Select value={filterPriority} onValueChange={(value) => setFilterPriority(value as Priority | 'all')}>
                  <SelectTrigger id="filterPriority-dialog">
                    <SelectValue placeholder="Все приоритеты" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все приоритеты</SelectItem>
                    {PRIORITIES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="filterStatus-dialog" className="block text-sm font-medium text-foreground mb-1">Статус</label>
                <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as Status | 'all')}>
                  <SelectTrigger id="filterStatus-dialog">
                    <SelectValue placeholder="Все статусы" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все статусы</SelectItem>
                    {STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="filterDatePopoverTrigger-dialog" className="block text-sm font-medium text-foreground mb-1">Дата выполнения</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="filterDatePopoverTrigger-dialog"
                      variant={'outline'}
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !filterDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filterDate ? format(filterDate, 'PPP', { locale: ru }) : <span>Выберите дату</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={filterDate ?? undefined}
                      onSelect={(date) => setFilterDate(date || null)}
                      initialFocus
                      locale={ru}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            {(searchTerm || filterPriority !== 'all' || filterStatus !== 'all' || filterDate) && (
                <Button onClick={resetFilters} variant="outline" size="sm" className="mt-4 w-full border-primary text-primary hover:bg-primary/10">
                  <FilterX className="mr-2 h-4 w-4" />
                  Сбросить фильтры
                </Button>
            )}
            <DialogFooter className="mt-4 sm:justify-end">
                <DialogClose asChild>
                    <Button type="button" variant="secondary">
                    Закрыть
                    </Button>
                </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="outline" size="sm" onClick={toggleSortOrder} className="ml-2">
          {sortOrder === 'asc' ? <SortAsc className="mr-2 h-4 w-4" /> : <SortDesc className="mr-2 h-4 w-4" />}
          Дата ({sortOrder === 'asc' ? 'старые' : 'новые'})
        </Button>
      </div>

      <TaskList tasks={filteredTasks} onDelete={handleDeleteRequest} onToggleStatus={handleToggleStatus} />

      <ConfirmationDialog
        open={showDeleteConfirmation}
        onOpenChange={setShowDeleteConfirmation}
        onConfirm={handleConfirmDelete}
        title="Удалить задачу?"
        description="Вы уверены, что хотите удалить эту задачу? Это действие нельзя будет отменить."
      />

      <AdBanner />
    </div>
  );
}
