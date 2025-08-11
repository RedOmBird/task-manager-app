import { TaskForm } from '@/components/task-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function NewTaskPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-center">Создать новую задачу</h1>
      <TaskForm />
    </div>
  );
}
