import { CircleCheck, Hourglass } from "lucide-react";

const StatusIndicator = ({
  done,
  total,
}: {
  done: number;
  total: number;
}) => {


  return (
    <div className="flex gap-2 text-sm items-center">
      <div className="flex items-center gap-1 bg-green-100 border px-2 py-0.5 rounded-full border-green-600 text-green-600">
        <CircleCheck size={18} /> <span className="text-black inter-semibold">{done}</span>
      </div>
      <div className="flex items-center gap-1 bg-red-100 px-2 py-0.5 rounded-full border-red-600 border text-red-600">
        <Hourglass size={15} /> <span className="text-black inter-semibold">{total}</span>
      </div>
    </div>
  );
};
export default StatusIndicator;
