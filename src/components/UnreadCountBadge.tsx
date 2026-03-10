import React from 'react';

interface UnreadCountBadgeProps {
  count: number;
  className?: string;
}

const UnreadCountBadge: React.FC<UnreadCountBadgeProps> = ({ count, className = '' }) => {
  if (count === 0) {
    return null;
  }

  return (
    <span
      className={`
        inline-flex items-center justify-center
        min-w-[20px] h-5 px-1.5
        text-xs font-semibold
        bg-[#FA280F] text-white
        rounded-full shadow-sm
        ${className}
      `}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default UnreadCountBadge; 