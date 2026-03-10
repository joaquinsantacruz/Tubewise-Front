import not_prio from "@/assets/icons/ideas-mark/bookmark_star-1.svg";
import prio_yellow from "@/assets/icons/ideas-mark/bookmark_star_yellow.svg";
import prio_blue from "@/assets/icons/ideas-mark/bookmark_star_blue.svg";
import prio_red from "@/assets/icons/ideas-mark/bookmark_star.svg";
import { useState, useEffect, useRef } from "react";
import { useIdeas } from "../../../hooks/useIdeas";
import Guider from "../../atoms/Guider";

const icons = [not_prio, prio_red, prio_yellow, prio_blue];

const PriorityFilterIdeas = () => {
  const [openGuider, setOpenGuider] = useState<boolean>(false);
  const priorityTimeout = useRef<NodeJS.Timeout | null>(null);
  const [current, setCurrent] = useState(0);
  const { setPriority } = useIdeas();

  const handleToggle = () => {
    const next = (current + 1) % 4;
    setCurrent(next);

    if (next === 0) {
      setPriority(undefined);
    } else {
      setPriority(next);
    }
  };

  useEffect(() => {
    return () => {
      setPriority(undefined);
      if (priorityTimeout.current) clearTimeout(priorityTimeout.current);
    };
  }, []);

  return (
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
      className="flex items-center relative select-none w-[105px] h-10  text-base gap-x-2 bg-white border-[#D1D1D1] border rounded-full justify-center cursor-pointer"
    >
      <img src={icons[current]} alt="priority icon" className="w-5 h-5" />
      Priority
      {openGuider && (
        <Guider show={openGuider} position="left-1/2 bottom-[-103px] -translate-x-1/2">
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
      )}
    </span>
  );
};

export default PriorityFilterIdeas;
