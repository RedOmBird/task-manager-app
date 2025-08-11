
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Task, Priority, Status } from '@/lib/types';

const TASKS_STORAGE_KEY = 'dailyPlannerTasks';

export function useTaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.error("Не удалось загрузить задачи из localStorage:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
      } catch (error) {
        console.error("Не удалось сохранить задачи в localStorage:", error);
      }
    }
  }, [tasks, isLoading]);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prevTasks) => [newTask, ...prevTasks]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }, []);

  const getTaskById = useCallback((id: string): Task | undefined => {
    return tasks.find((task) => task.id === id);
  }, [tasks]);

  const toggleTaskStatus = useCallback((id: string, newStatus?: Status) => {
    setTasks(prevTasks => {
      const taskToUpdate = prevTasks.find(task => task.id === id);
      if (!taskToUpdate) {
        return prevTasks;
      }

      let finalStatus: Status;
      if (newStatus) {
        finalStatus = newStatus;
      } else {
        // Default toggle logic
        if (taskToUpdate.status === 'pending') finalStatus = 'in-progress';
        else if (taskToUpdate.status === 'in-progress') finalStatus = 'completed';
        else finalStatus = 'pending'; // This case is for 'completed' -> 'pending' (re-opening)
      }

      if (finalStatus === 'completed') {
        // Task is being completed, so delete it
        return prevTasks.filter(task => task.id !== id);
      } else {
        // Task is being set to 'pending' or 'in-progress', so update it
        return prevTasks.map(task =>
          task.id === id
            ? { ...task, status: finalStatus, updatedAt: new Date().toISOString() }
            : task
        );
      }
    });
  }, []);


  return {
    tasks,
    isLoading,
    addTask,
    updateTask,
    deleteTask,
    getTaskById,
    toggleTaskStatus,
    setTasks
  };
}
