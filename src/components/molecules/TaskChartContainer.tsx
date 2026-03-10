import React from 'react';
import CircularChart from '../atoms/Charts/CircularChart';
import dots from '@/assets/icons/more_horiz.svg';

const TaskChartContainer: React.FC = () => {
  return (
    <div className="bg-white inter h-full max-[1120px]:max-w-full w-full max-w-[34.9%] p-6 rounded-3xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm inter-semibold">My Task Overview</h2>
        <img src={dots} alt="dots" />
      </div>

      <div className="flex items-center justify-center w-full h-full">
        <CircularChart />
      </div>
    </div>
  );
};

export default TaskChartContainer;
