"use client";

interface NavButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export default function NavButton({ label, active, onClick }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`text-left px-3 py-2 rounded-xl border transition-colors ${
        active
          ? "border-slate-900 dark:border-white bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium"
          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
      }`}
    >
      {label}
    </button>
  );
}

