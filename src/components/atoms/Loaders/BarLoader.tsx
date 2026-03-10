import React from "react";

interface props {
  width: number | string;
  height: number | string;
}

const BarLoader: React.FC<props> = ({ width, height }) => {
  return (
    <div
      className="animate-pulse bg-gray-400/50 rounded-full shrink-0"
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    ></div>
  );
};


export default BarLoader;
