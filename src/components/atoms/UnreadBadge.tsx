import React from 'react';

interface UnreadBadgeProps {
  count: number;
  className?: string;
}

const UnreadBadge: React.FC<UnreadBadgeProps> = ({ count, className = '' }) => {
  if (count === 0) return null;
  
  return (
    <span className={`bg-[#FA280F] text-white text-xs rounded-full px-1.5 py-0.5 min-w-[16px] h-4 flex-shrink-0 flex items-center justify-center font-semibold shadow-sm ${className}`}>
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default UnreadBadge; 