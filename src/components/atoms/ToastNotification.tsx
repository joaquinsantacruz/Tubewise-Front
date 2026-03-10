import React, { useEffect, useState } from "react";
import { CircleAlert, CheckCheck, BadgeInfo, CircleX } from "lucide-react";

interface Props {
  type: "info" | "success" | "warning" | "error";
  description: string;
  title: string;
  duration?: number;
}

const toastStyles = {
  info: {
    bg: "bg-white",
    text: "text-blue-800",
    iconBg: "bg-blue-200/20",
    ring: "ring-blue-300",
    bar: "bg-blue-500",
    icon: <BadgeInfo color="blue" />,
  },
  success: {
    bg: "bg-white",
    text: "text-green-800",
    iconBg: "bg-green-200/20",
    ring: "ring-green-300",
    bar: "bg-green-500",
    icon: <CheckCheck color="green" />,
  },
  warning: {
    bg: "bg-white",
    text: "text-orange-800",
    iconBg: "bg-orange-200/20",
    ring: "ring-orange-300",
    bar: "bg-orange-500",
    icon: <CircleAlert color="orange" />,
  },
  error: {
    bg: "bg-white",
    text: "text-red-800",
    iconBg: "bg-red-200/20",
    ring: "ring-red-300",
    bar: "bg-red-500",
    icon: <CircleX color="red" />,
  },
};

const ToastNotification: React.FC<Props> = ({
  type = "info",
  description,
  title,
  duration = 5000,
}) => {
  const styles = toastStyles[type];
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div
      className={`flex flex-col !overflow-hidden w-full z-50 items-start gap-3 px-4 py-3 rounded-xl  shadow-md ring-1 ${styles.ring} ${styles.bg} max-w-md`}
    >
      {/* Contenido */}
      <div className="flex items-center !overflow-hidden w-full gap-3">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full ${styles.iconBg}`}
        >
          <span className="text-lg">{styles.icon}</span>
        </div>

        <div className="flex-1 items-center">
          <p className={`font-semibold sr-only ${styles.text}`}>{title}</p>
          <p className={`text-sm ${styles.text}`}>{description}</p>
        </div>

        <button
          className="text-gray-400 cursor-pointer hover:text-black transition"
          onClick={() => setVisible(false)}
        >
          ✕
        </button>

        {/* <div className="w-full h-1 bg-gray-200 absolute left-0 bottom-0 rounded overflow-hidden mt-2">
          <div
            className={`h-full ${styles.bar}`}
            style={{
              animation: `toast-bar ${duration}ms linear forwards`,
            }}
          ></div>
        </div> */}
      </div>

      {/* Barra de progreso */}

      {/* <style>
        {`
          @keyframes toast-bar {
            from { width: 100%; }
            to { width: 0%; }
          }
        `}
      </style> */}
    </div>
  );
};

export default ToastNotification;
