"use client";

import Logo from "./ui/Logo";
import NavButton from "./ui/NavButton";
import Image from "next/image";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onAddReview: () => void;
  theme: "light" | "dark";
  onThemeToggle: () => void;
}

export default function Sidebar({
  activeTab,
  onTabChange,
  onAddReview,
  theme,
  onThemeToggle,
}: SidebarProps) {
  return (
    <aside className="w-72 h-screen sticky top-0 flex flex-col justify-between border-r border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-900 flex-shrink-0">
      <div>
        <Logo theme={theme} />
        <nav className="flex flex-col gap-2">
          <NavButton
            label="Feed"
            active={activeTab === "feed"}
            onClick={() => onTabChange("feed")}
          />
          <NavButton
            label="Rankings"
            active={activeTab === "rankings"}
            onClick={() => onTabChange("rankings")}
          />
          <NavButton
            label="Profile"
            active={activeTab === "profile"}
            onClick={() => onTabChange("profile")}
          />
          <button
            onClick={onAddReview}
            className="mt-3 px-4 py-2 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium hover:opacity-90 transition-opacity"
          >
            Review
          </button>
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <Image
          src="https://randomuser.me/api/portraits/men/11.jpg"
          alt="User avatar"
          width={40}
          height={40}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">You</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">@musee_user</div>
        </div>
        <button
          onClick={onThemeToggle}
          className="text-sm border border-slate-300 dark:border-slate-700 rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>
    </aside>
  );
}

