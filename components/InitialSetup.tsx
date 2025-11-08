"use client";

import { useEffect } from "react";

interface InitialSetupProps {
  onComplete: () => void;
}

export default function InitialSetup({ onComplete }: InitialSetupProps) {
  // Skip setup immediately - no seeding needed
  useEffect(() => {
    onComplete();
  }, [onComplete]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-8 max-w-2xl w-full text-center">
        <div className="mb-6">
          <span className="text-4xl">🎵</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Welcome to Your Album Rankings
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Start by adding your first album using the Review button.
        </p>
      </div>
    </div>
  );
}
