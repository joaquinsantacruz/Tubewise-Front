import React from "react";
import CircularLoader from "./CircularLoader";

const AppSuspenseLoader: React.FC = () => (
  <div className="flex items-center justify-center h-[80vh] w-full">
    <CircularLoader size={40} />
  </div>
);

export default AppSuspenseLoader; 