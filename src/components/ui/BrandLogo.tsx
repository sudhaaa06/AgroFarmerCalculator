import React from 'react';

interface BrandLogoProps {
  sizeClass?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  sizeClass = 'w-11 h-11',
  className = '',
}) => {
  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden bg-white border-2 border-[#15803D]/30 dark:border-emerald-500/40 shadow-sm shrink-0 flex items-center justify-center ${className}`}
    >
      <img
        src="/logo.jpg"
        alt="Farmer Calculator Logo"
        className="w-full h-full object-cover scale-135"
        loading="eager"
      />
    </div>
  );
};
