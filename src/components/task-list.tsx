'use client';

import type { Task, Status } from '@/lib/types';
import { TaskItem } from './task-item';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TaskListProps {
  tasks: Task[];
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, newStatus?: Status) => void;
  title?: string;
}

export function TaskList({ tasks, onDelete, onToggleStatus, title = "Список задач" }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">Задачи не найдены. Попробуйте добавить новую!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onDelete={onDelete} onToggleStatus={onToggleStatus} />
      ))}
    </div>
  );
}
