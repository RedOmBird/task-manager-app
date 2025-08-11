
'use client';

import type { Task, Priority, Status } from '@/lib/types';
import { PRIORITIES, STATUSES } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Edit, Trash2, MoreVertical, CalendarDays, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import Link from 'next/link';
import { format, parseISO, isPast, isToday, isTomorrow } from 'date-fns';
import { ru } from 'date-fns/locale';

interface TaskItemProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, newStatus?: Status) => void;
}

function getPriorityClass(priority: Priority): string {
  switch (priority) {
    case 'high': return 'bg-red-500 hover:bg-red-600';
    case 'medium': return 'bg-yellow-500 hover:bg-yellow-600';
    case 'low': return 'bg-green-500 hover:bg-green-600';
    default: return 'bg-gray-500 hover:bg-gray-600';
  }
}

function getStatusVariant(status: Status): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case 'completed': return 'default'; // primary color
    case 'in-progress': return 'secondary';
    case 'pending': return 'outline';
    default: return 'outline';
  }
}


export function TaskItem({ task, onDelete, onToggleStatus }: TaskItemProps) {
  const priorityLabel = PRIORITIES.find(p => p.value === task.priority)?.label || task.priority;
  const statusLabel = STATUSES.find(s => s.value === task.status)?.label || task.status;

  const dueDate = task.dueDate ? parseISO(task.dueDate) : null;
  let dueDateText = '';
  let dueDateClass = 'text-muted-foreground';

  if (dueDate) {
    if (isPast(dueDate) && !isToday(dueDate) && task.status !== 'completed') {
      dueDateText = `Просрочено: ${format(dueDate, 'PPP', { locale: ru })}`;
      dueDateClass = 'text-destructive font-medium';
    } else if (isToday(dueDate) && task.status !== 'completed') {
      dueDateText = `Срок: Сегодня, ${format(dueDate, 'PPP', { locale: ru })}`;
      dueDateClass = 'text-yellow-600 dark:text-yellow-400 font-medium';
    } else if (isTomorrow(dueDate) && task.status !== 'completed') {
      dueDateText = `Срок: Завтра, ${format(dueDate, 'PPP', { locale: ru })}`;
      dueDateClass = 'text-blue-600 dark:text-blue-400 font-medium';
    }
     else {
      dueDateText = `Срок: ${format(dueDate, 'PPP', { locale: ru })}`;
    }
  }
  
  const statusIcon = task.status === 'completed' ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : 
                     task.status === 'in-progress' ? <Zap className="h-4 w-4 text-blue-500" /> :
                     <AlertTriangle className="h-4 w-4 text-yellow-500" />;

  const isEdited = task.updatedAt !== task.createdAt;
  const dateToDisplay = isEdited ? task.updatedAt : task.createdAt;
  const dateLabel = isEdited ? "Отредактировано:" : "Создано:";

  return (
    <Card className="mb-4 shadow-lg hover:shadow-xl transition-shadow duration-200">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold">{task.title}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/tasks/${task.id}/edit`} className="flex items-center cursor-pointer">
                  <Edit className="mr-2 h-4 w-4" /> Редактировать
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive flex items-center cursor-pointer">
                <Trash2 className="mr-2 h-4 w-4" /> Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {task.description && (
          <CardDescription className="text-sm text-muted-foreground pt-1 whitespace-pre-wrap">
            {task.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center space-x-2">
          <Badge className={`${getPriorityClass(task.priority)} text-white`}>
            {priorityLabel}
          </Badge>
          <Badge variant={getStatusVariant(task.status)}>
            <div className="flex items-center gap-1">
                {statusIcon}
                {statusLabel}
            </div>
          </Badge>
        </div>
        {dueDateText && (
          <div className={`flex items-center text-xs ${dueDateClass}`}>
            <CalendarDays className="mr-1.5 h-4 w-4" />
            {dueDateText}
          </div>
        )}
         <div className="text-xs text-muted-foreground mt-2">
          {dateLabel} {format(parseISO(dateToDisplay), 'PPP p', { locale: ru })}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        {task.status !== 'completed' && (
          <Button 
            onClick={() => onToggleStatus(task.id, task.status === 'pending' ? 'in-progress' : 'completed')}
            variant="outline" 
            size="sm"
          >
            {task.status === 'pending' ? 'Начать' : 'Завершить'}
          </Button>
        )}
         {task.status === 'completed' && ( // This button is effectively not shown due to auto-deletion on completion
          <Button 
            onClick={() => onToggleStatus(task.id, 'pending')}
            variant="outline" 
            size="sm"
          >
            Открыть заново
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
