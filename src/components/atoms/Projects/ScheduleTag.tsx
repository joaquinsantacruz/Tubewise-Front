import dayjs from "dayjs";

const ScheduleTag = ({
  date,
  alert,
}: {
  date?: string | null | undefined;
  alert?: boolean;
}) => {
  const formattedDate = date ? dayjs(date).format("MMM D") : "Not scheduled";

  return (
    <div className="flex items-center text-sm gap-1">
      <span>{formattedDate}</span>
      {alert && <span className="text-red-500">⚠️</span>}
    </div>
  );
};

export default ScheduleTag;
