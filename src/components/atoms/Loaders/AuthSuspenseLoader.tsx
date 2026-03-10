import React from "react";
import CircularLoader from "./CircularLoader";

const AuthSuspenseLoader: React.FC = () => (
  <div className="relative w-full min-h-screen bg-[#4587FF] overflow-hidden flex items-center justify-center">
    <div className="w-full h-full fixed top-0 left-0 bg-[url('./assets/bg/background.png')] 2xl:bg-size-[1400px] bg-no-repeat bg-cover bg-bottom-left z-0" />
    <div className="relative p-5 bg-white rounded-xl z-10">
      <CircularLoader size={40} />
    </div>
  </div>
);

export default AuthSuspenseLoader;
