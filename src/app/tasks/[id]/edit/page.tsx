'use client';

import { useParams, useRouter } from 'next/navigation';
import { useTaskManager } from '@/hooks/use-task-manager';
import { TaskForm } from '@/components/task-form';
import { useEffect, useState } from 'react';
import type { Task } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams();
  const { getTaskById, isLoading: tasksLoading } = useTaskManager();
  const [task, setTask] = useState<Task | undefined | null>(undefined); // undefined: loading, null: not found

  const taskId = Array.isArray(params.id) ? params.id[0] : params.id;

  useEffect(() => {
    if (taskId && !tasksLoading) {
      const foundTask = getTaskById(taskId);
      setTask(foundTask || null); 
    }
  }, [taskId, getTaskById, tasksLoading]);

  if (tasksLoading || task === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Загрузка задачи...</p>
      </div>
    );
  }

  if (task === null) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-200px)] text-center">
        <AlertTriangle className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold mb-2">Задача не найдена</h1>
        <p className="text-muted-foreground mb-6">Не удалось найти задачу с указанным ID.</p>
        <button onClick={() => router.push('/dashboard')} className="text-primary hover:underline">
          Вернуться на главную
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-center">Редактировать задачу</h1>
      <TaskForm initialTask={task} />
    </div>
  );
}
