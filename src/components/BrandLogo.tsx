import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md' }) => {
  const dims =
    size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';

  return (
    <div
      className={`flex shrink-0 items-center justify-center ${dims} transition-transform duration-200 group-hover:scale-105`}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Clean crisp white architectural tile */}
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        {/* Outer subtle radius ring */}
        <circle
          cx="18"
          cy="18"
          r="11.5"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        {/* Mid crisp ink ring with clean gap */}
        <path
          d="M 18 10.5 A 7.5 7.5 0 1 1 10.5 18"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Single bold crimson epicenter dot */}
        <circle cx="18" cy="18" r="3.5" fill="#E11D48" />
      </svg>
    </div>
  );
};

export const BrandLogo: React.FC = () => {
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark size="md" />
      <span className="font-display text-[17px] font-bold tracking-tight text-slate-950">
        AI<span className="text-rose-600">Blast</span>Radius
      </span>
    </div>
  );
};
