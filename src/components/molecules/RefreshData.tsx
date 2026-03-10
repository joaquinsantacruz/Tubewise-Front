import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import Guider from "../atoms/Guider";

interface RefreshDataProps {
  func: () => Promise<void> | void;
}

const RefreshData = ({ func }: RefreshDataProps) => {
  const [isCooldown, setIsCooldown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cooldownEnd, setCooldownEnd] = useState<number | null>(null);

  const [openGuider, setOpenGuider] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  const handleRefresh = async () => {
    if (isCooldown || isLoading) return;

    try {
      setIsLoading(true);
      await func();
    } finally {
      setIsLoading(false);
      setIsCooldown(true);

      const end = Date.now() + 300000;
      setCooldownEnd(end);

      setTimeout(() => {
        setIsCooldown(false);
        setCooldownEnd(null);
        setTimeLeft(0);
      }, 300000);
    }
  };

  useEffect(() => {
    if (!isCooldown || !cooldownEnd) return;

    const interval = setInterval(() => {
      const diff = cooldownEnd - Date.now();
      setTimeLeft(diff > 0 ? Math.ceil(diff / 1000) : 0);
    }, 1000);

    return () => clearInterval(interval);
  }, [isCooldown, cooldownEnd]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      onClick={handleRefresh}
      onMouseEnter={() => setOpenGuider(true)}
      onMouseLeave={() => setOpenGuider(false)}
      className={`select-none relative border z-2 rounded-full flex items-center justify-center h-10 w-10
        border-[#D1D1D1] bg-white
        ${
          isCooldown || isLoading
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer"
        }`}
    >
      <Guider show={openGuider} position=" left-1/2 bottom-[-30.5px] -translate-x-1/2">
        {isCooldown ? `Next in ${formatTime(timeLeft)}` : "Refresh"}
      </Guider>

      <div
        className={`transition-transform ${isLoading ? "animate-spin" : ""}`}
      >
        <RefreshCw strokeWidth={1.5} size={20} />
      </div>
    </div>
  );
};

export default RefreshData;
