
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Task, Priority, Status } from '@/lib/types';
import { PRIORITIES, STATUSES } from '@/lib/types';
import { useTaskManager } from '@/hooks/use-task-manager';
// Removed useToast as it's no longer used here

const taskFormSchema = z.object({
  title: z.string().min(1, { message: 'Название обязательно' }).max(100, { message: 'Название слишком длинное' }),
  description: z.string().max(500, { message: 'Описание слишком длинное' }).optional(),
  priority: z.enum(['low', 'medium', 'high'], { required_error: 'Приоритет обязателен' }),
  status: z.enum(['pending', 'in-progress', 'completed'], { required_error: 'Статус обязателен' }),
  dueDate: z.date().optional(),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskFormProps {
  initialTask?: Task;
}

export function TaskForm({ initialTask }: TaskFormProps) {
  const router = useRouter();
  const { addTask, updateTask } = useTaskManager();
  // const { toast } = useToast(); // Removed toast usage

  const defaultValues: Partial<TaskFormValues> = initialTask
    ? {
        title: initialTask.title,
        description: initialTask.description,
        priority: initialTask.priority,
        status: initialTask.status,
        dueDate: initialTask.dueDate ? parseISO(initialTask.dueDate) : undefined,
      }
    : {
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
      };

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  function onSubmit(data: TaskFormValues) {
    const taskPayload = {
      title: data.title,
      description: data.description,
      priority: data.priority as Priority,
      status: data.status as Status,
      dueDate: data.dueDate ? data.dueDate.toISOString().split('T')[0] : undefined, // Store date part only
    };

    if (initialTask) {
      updateTask(initialTask.id, taskPayload);
      // toast({ title: 'Задача обновлена', description: `Задача "${data.title}" была успешно обновлена.` }); // Removed toast
    } else {
      addTask(taskPayload);
      // toast({ title: 'Задача создана', description: `Задача "${data.title}" была успешно создана.` }); // Removed toast
    }
    router.push('/dashboard');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl mx-auto p-4 sm:p-6 bg-card rounded-lg shadow-md">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Название задачи</FormLabel>
              <FormControl>
                <Input placeholder="Например, подготовить отчет" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Описание</FormLabel>
              <FormControl>
                <Textarea placeholder="Добавьте детали задачи..." className="resize-y min-h-[100px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Приоритет</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите приоритет" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Статус</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите статус" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Срок выполнения</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? (
                        format(field.value, 'PPP', { locale: ru })
                      ) : (
                        <span>Выберите дату</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0)) } // Disable past dates
                    initialFocus
                    locale={ru}
                  />
                </PopoverContent>
              </Popover>
              <FormDescription>
                Необязательно. Укажите, если у задачи есть крайний срок.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end space-x-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Отмена
          </Button>
          <Button type="submit" className="bg-primary hover:bg-primary/90">
            {initialTask ? 'Сохранить изменения' : 'Создать задачу'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
