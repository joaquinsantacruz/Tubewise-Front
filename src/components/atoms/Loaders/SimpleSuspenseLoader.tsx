import React from "react";
import CircularLoader from "./CircularLoader";

const SimpleSuspenseLoader: React.FC = () => (
  <div className="flex items-center justify-center h-screen w-full bg-white">
    <CircularLoader size={40} />
  </div>
);

export default SimpleSuspenseLoader;