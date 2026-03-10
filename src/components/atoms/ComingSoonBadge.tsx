import React from "react";
import { PlayCircle } from "lucide-react";

interface ComingSoonBadgeProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "px-1.5 py-0.5 text-[10px] gap-0.5",
  md: "px-3 py-1 text-sm gap-2",
  lg: "px-4 py-2 text-base gap-3",
};

const iconSize = {
  sm: 11,
  md: 16,
  lg: 20,
};

const ComingSoonBadge: React.FC<ComingSoonBadgeProps> = ({ size = "md", className = "" }) => (
  <span
    className={`inline-flex items-center border border-[#FA280F] rounded-full text-[#FA280F] bg-[#FFF5F3] font-semibold ${sizeClasses[size]} coming-soon-shine ${className}`}
  >
    <PlayCircle className="shrink-0" size={iconSize[size]} />
    Coming Soon
  </span>
);

export default ComingSoonBadge; 