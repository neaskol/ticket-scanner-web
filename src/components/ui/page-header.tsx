"use client";

import { ThemeToggle } from "./theme-toggle";

interface PageHeaderProps {
  title: string;
  showThemeToggle?: boolean;
  leftAction?: React.ReactNode;
}

export function PageHeader({ title, showThemeToggle = true, leftAction }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between py-4">
      <div className="w-8">
        {leftAction}
      </div>
      <h1 className="title-page">{title}</h1>
      <div className="w-8 flex justify-end">
        {showThemeToggle && <ThemeToggle />}
      </div>
    </div>
  );
}
