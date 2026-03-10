import React from 'react';

interface StatusConfig {
  label: string;
  color: string;
  dot: string;
}

const statusMap: Record<number, StatusConfig> = {
  1: {
    label: 'Not started',
    color: 'text-blue-700',
    dot: 'bg-blue-500',
  },
  2: {
    label: 'In progress',
    color: 'text-orange-600',
    dot: 'bg-orange-500',
  },
  3: {
    label: 'Pending',
    color: 'text-red-600',
    dot: 'bg-red-500',
  },
  4: {
    label: 'Overdue',
    color: 'text-red-600',
    dot: 'bg-red-500',
  },
};

interface StatusProps {
  status: number;
}

const Status: React.FC<StatusProps> = ({ status }) => {
  const current = statusMap[status] || {
    label: 'Unknown',
    color: 'text-gray-500',
    dot: 'bg-gray-400',
  };

  return (
    <div className={`flex items-center gap-2 ${current.color}`}>
      <span className={`w-2.5 h-2.5 rounded-full ${current.dot}`}></span>
      <span className="text-sm">{current.label}</span>
    </div>
  );
};

export default Status;
