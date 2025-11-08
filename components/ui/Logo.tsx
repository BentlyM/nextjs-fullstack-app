"use client";

import Image from "next/image";

interface LogoProps {
  theme?: "light" | "dark";
}

export default function Logo({ theme = "light" }: LogoProps) {
  const logoSrc = theme === "dark" 
    ? "/images/musseelogo_white.png" 
    : "/images/Museelogo.jpg";

  return (
    <div className="mb-6">
      <Image
        src={logoSrc}
        alt="Musee Logo"
        width={120}
        height={48}
        className="h-auto w-auto max-w-[120px] object-contain"
        priority
      />
    </div>
  );
}

