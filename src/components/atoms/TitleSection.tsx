import React from "react";
import Cached from "@/assets/icons/cached.svg";
import Tune from "@/assets/icons/tune.svg";

interface Prop {
  children: React.ReactNode;
}

const TitleSection: React.FC<Prop> = ({ children }) => {
  return (
    <div className="flex items-center w-full justify-between">
      <h1 className="text-3xl max-sm:text-2xl inter-semibold">{children}</h1>

      <div className="flex gap-x-3">
        <div className="border rounded-full border-[#D1D1D1] bg-white  flex items-center justify-center h-10 w-10">
          <div className="h-4.5 w-4.5">
            <img
              className="w-full h-full object-contain"
              src={Cached}
              alt="cached"
            />
          </div>
        </div>
        <div className="border rounded-full border-[#D1D1D1] bg-white flex items-center justify-center h-10 w-10">
          <div className="h-4.5 w-4.5">
            <img
              className="w-full h-full object-contain"
              src={Tune}
              alt="tune"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitleSection;
