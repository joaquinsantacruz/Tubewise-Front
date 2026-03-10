import not_prio from "@/assets/icons/ideas-mark/bookmark_star-1.svg";
import prio_yellow from "@/assets/icons/ideas-mark/bookmark_star_yellow.svg";
import prio_blue from "@/assets/icons/ideas-mark/bookmark_star_blue.svg";
import prio_red from "@/assets/icons/ideas-mark/bookmark_star.svg";
import { useState, useEffect, useRef } from "react";
import { useTasks } from "../../hooks/useTasks";
import RefreshData from "./RefreshData";
import Guider from "../atoms/Guider";

const icons = [not_prio, prio_red, prio_yellow, prio_blue];
const statusLabels = [
  "All",
  "Not Started",
  "In Progress",
  "Submitted",
  "Mod. Requested",
  "Completed",
];
const statusIds = [undefined, 1, 2, 3, 4, 5];

const PriorityFilterTask = () => {
  const [current, setCurrent] = useState(0);
  const [currentStatus, setCurrentStatus] = useState(0);
  const { setPriority, setStatus, refetchMyTasks } = useTasks();

  const [openGuider, setOpenGuider] = useState<boolean>(false);
  const [openGuiderStatus, setOpenGuiderStatus] = useState<boolean>(false);

  const priorityTimeout = useRef<NodeJS.Timeout | null>(null);
  const statusTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleToggle = () => {
    const next = (current + 1) % 4;
    setCurrent(next);

    if (next === 0) {
      setPriority(undefined);
    } else {
      setPriority(next);
    }
  };

  const handleStatusToggle = () => {
    const next = (currentStatus + 1) % 6;
    setCurrentStatus(next);
    setStatus(statusIds[next]);
  };

  useEffect(() => {
    return () => {
      setPriority(undefined);
      setStatus(undefined);
      if (priorityTimeout.current) clearTimeout(priorityTimeout.current);
      if (statusTimeout.current) clearTimeout(statusTimeout.current);
    };
  }, []);

  return (
    <>
      <div className="flex items-center gap-x-2.5">
        <RefreshData func={refetchMyTasks} />
        <span
          onClick={handleToggle}
          onMouseEnter={() => {
            priorityTimeout.current = setTimeout(() => {
              setOpenGuider(true);
            }, 500);
          }}
          onMouseLeave={() => {
            if (priorityTimeout.current) clearTimeout(priorityTimeout.current);
            setOpenGuider(false);
          }}
          className="flex items-center select-none relative w-[105px] h-10  text-base gap-x-2 bg-white border-[#D1D1D1] border rounded-full justify-center cursor-pointer"
        >
          <img src={icons[current]} alt="priority icon" className="w-5 h-5" />
          Priority
          <Guider
            show={openGuider}
            position="left-1/2 bottom-[-103px] -translate-x-1/2"
          >
            <ul className="flex flex-col gap-y-2">
              <li className="flex items-center gap-x-2 h-6">
                <img
                  src={prio_red}
                  alt="priority icon"
                  className="w-5 h-5 shrink-0"
                />
                <span className="leading-none">High</span>
              </li>
              <li className="flex items-center gap-x-2 h-6">
                <img
                  src={prio_yellow}
                  alt="priority icon"
                  className="w-5 h-5 shrink-0"
                />
                <span className="leading-none">Medium</span>
              </li>
              <li className="flex items-center gap-x-2 h-6">
                <img
                  src={prio_blue}
                  alt="priority icon"
                  className="w-5 h-5 shrink-0"
                />
                <span className="leading-none">Low</span>
              </li>
            </ul>
          </Guider>
        </span>
        <span
          onClick={handleStatusToggle}
          onMouseEnter={() => {
            statusTimeout.current = setTimeout(() => {
              setOpenGuiderStatus(true);
            }, 500);
          }}
          onMouseLeave={() => {
            if (statusTimeout.current) clearTimeout(statusTimeout.current);
            setOpenGuiderStatus(false);
          }}
          className="flex items-center select-none w-[170px] relative h-10 text-base gap-x-2 bg-white border-[#D1D1D1] border rounded-full justify-center cursor-pointer"
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor:
                currentStatus === 1 // Not Started
                  ? "#A0AEC0" // gray
                  : currentStatus === 2 // In Progress
                  ? "#FBBF24" // yellow
                  : currentStatus === 3 // Submitted
                  ? "#3182CE" // blue
                  : currentStatus === 4 // Mod. Requested
                  ? "#E53E3E" // red
                  : currentStatus === 5 // Completed
                  ? "#38A169" // green
                  : "#CBD5E0", // default
            }}
          ></div>

          {statusLabels[currentStatus]}
          <Guider
            position="left-1/2 bottom-[-30.5px] -translate-x-1/2"
            show={openGuiderStatus}
          >
            Status
          </Guider>
        </span>
      </div>
    </>
  );
};

export default PriorityFilterTask;
