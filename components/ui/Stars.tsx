"use client";

interface StarsProps {
  value?: number;
  onChange?: (value: number) => void;
  size?: "text-base" | "text-lg" | "text-xl" | "text-2xl";
}

export default function Stars({ value = 0, onChange, size = "text-base" }: StarsProps) {
  return (
    <div className={`flex items-center gap-1 ${size}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange?.(star)}
          disabled={!onChange}
          className={`select-none transition-colors ${
            value >= star
              ? "text-yellow-400"
              : "text-slate-400 dark:text-slate-500"
          } ${onChange ? "hover:text-yellow-300 cursor-pointer" : "cursor-default"}`}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

