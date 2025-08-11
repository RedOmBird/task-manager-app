
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { LogoIcon } from '@/components/icons/logo-icon';

export default function AppHeader() {
  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/dashboard" className="flex items-center gap-2">
          <LogoIcon className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-semibold text-foreground">Ежедневник</h1>
        </Link>
        <Button asChild>
          <Link href="/tasks/new">
            <PlusCircle className="h-4 w-4" />
            <span className="hidden min-[460px]:inline">Добавить задачу</span> {/* Текст скрыт на экранах меньше 460px */}
          </Link>
        </Button>
      </div>
    </header>
  );
}
