import not_prio from "@/assets/icons/ideas-mark/bookmark_star-1.svg";
import prio_yellow from "@/assets/icons/ideas-mark/bookmark_star_yellow.svg";
import prio_blue from "@/assets/icons/ideas-mark/bookmark_star_blue.svg";
import prio_red from "@/assets/icons/ideas-mark/bookmark_star.svg";
import { useState, useEffect, useRef } from "react";
import { useProjects } from "../../hooks/useProjects";
import RefreshData from "../molecules/RefreshData";
import Guider from "./Guider";

const icons = [not_prio, prio_red, prio_yellow, prio_blue];
const statusLabels = ["All", "Pending", "In Progress", "Completed"];
const statusIds = [undefined, 1, 2, 3];

const PriorityFilterProjects = () => {
  const [currentPriority, setCurrentPriority] = useState(0);
  const [currentStatus, setCurrentStatus] = useState(0);
  const { setPriority, setStatus, refetchProjects } = useProjects();

  const [openGuider, setOpenGuider] = useState<boolean>(false);
  const [openGuiderStatus, setOpenGuiderStatus] = useState<boolean>(false);

  const priorityTimeout = useRef<NodeJS.Timeout | null>(null);
  const statusTimeout = useRef<NodeJS.Timeout | null>(null);

  const handlePriorityToggle = () => {
    const next = (currentPriority + 1) % 4;
    setCurrentPriority(next);
    setPriority(next === 0 ? undefined : next);
  };

  const handleStatusToggle = () => {
    const next = (currentStatus + 1) % 4;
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
    <div className="flex gap-2">
      <RefreshData func={refetchProjects} />

      {/* Priority */}
      <span
        onClick={handlePriorityToggle}
        onMouseEnter={() => {
          priorityTimeout.current = setTimeout(() => {
            setOpenGuider(true);
          }, 500);
        }}
        onMouseLeave={() => {
          if (priorityTimeout.current) clearTimeout(priorityTimeout.current);
          setOpenGuider(false);
        }}
        className="flex items-center select-none relative w-[105px] h-10 text-base gap-x-2 bg-white border-[#D1D1D1] border rounded-full justify-center cursor-pointer"
      >
        <img
          src={icons[currentPriority]}
          alt="priority icon"
          className="w-5 h-5"
        />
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

      {/* Status */}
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
        className="flex relative items-center select-none w-[130px] h-10 text-base gap-x-2 bg-white border-[#D1D1D1] border rounded-full justify-center cursor-pointer"
      >
        <div
          className="w-2 h-2 rounded-full"
          style={{
            backgroundColor:
              currentStatus === 1
                ? "#A0AEC0"
                : currentStatus === 2
                ? "#FBBF24"
                : currentStatus === 3
                ? "#38A169"
                : "#CBD5E0",
          }}
        ></div>
        {statusLabels[currentStatus]}

        <Guider position="left-1/2 bottom-[-30.5px] -translate-x-1/2" show={openGuiderStatus}>
          Status
        </Guider>
      </span>
    </div>
  );
};

export default PriorityFilterProjects;
