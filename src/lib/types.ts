export type Priority = 'low' | 'medium' | 'high';
export type Status = 'pending' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: Status;
  dueDate?: string; // ISO string for date
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high', label: 'Высокий' },
];

export const STATUSES: { value: Status; label: string }[] = [
  { value: 'pending', label: 'Ожидает' },
  { value: 'in-progress', label: 'В процессе' },
  { value: 'completed', label: 'Завершено' },
];
