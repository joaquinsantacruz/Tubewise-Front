const statusMap: Record<number, { label: string; color: string; bg: string; dot: string }> = {
  2: {
    label: 'Idea',
    color: 'text-[#B42318]',
    bg: 'bg-[#FEF3F2]',
    dot: 'bg-[#F04438]',
  },
  1: {
    label: 'Scrapped',
    color: 'text-[#B54708]',
    bg: 'bg-[#FFFAEB]',
    dot: 'bg-[#F79009]',
  },
  3: {
    label: 'Approved',
    color: 'text-[#027A48]',
    bg: 'bg-[#ECFDF3]',
    dot: 'bg-[#12B76A]',
  }
}

interface Props {
  state_id: number;
}

const IdeasStatus: React.FC<Props> = ({ state_id }) => {
  const current = statusMap[state_id] || {
    label: 'Unknown',
    color: 'text-gray-500',
    bg: 'bg-gray-100',
    dot: 'bg-gray-400',
  };

  return (
    <span className={`flex items-center justify-center px-2 rounded-full gap-2 ${current.bg} ${current.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`}></span>
      <span className='text-sm'>{current.label}</span>
    </span>
  );
};

export default IdeasStatus;
