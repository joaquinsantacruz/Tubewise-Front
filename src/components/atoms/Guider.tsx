import type { ReactNode } from "react";
import { useState, useEffect } from "react";

const Guider = ({
  children,
  position,
  show,
}: {
  children: ReactNode;
  position: string;
  show: boolean;
}) => {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (show) {
      setVisible(true);
    } else {
      const timeout = setTimeout(() => setVisible(false), 440);
      return () => clearTimeout(timeout);
    }
  }, [show]);

  if (!visible) return null;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`bg-black/80 text-xs z-50 cursor-default font-light text-white rounded-lg absolute ${position} py-1.5 px-3
  transition-all duration-300 transform whitespace-nowrap
  ${show ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
    >
      {children}
      <span
        className="absolute left-1/2 top-[-5px] -translate-x-1/2
  w-0 h-0 border-l-6 border-r-6 border-l-transparent border-r-transparent border-b-6 border-b-black/80"
      ></span>
    </div>
  );
};

export default Guider;
