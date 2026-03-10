import React from "react";
import Lupa from "@/assets/icons/mobile/mystery.svg";

const SearchMobile: React.FC = () => {
  return (
    <div className="border rounded-full border-[#D1D1D1]  flex items-center justify-center h-10 w-10">
      <div className="h-4.5 w-4.5">
        <img
          className="w-full h-full object-contain"
          src={Lupa}
          alt="lupa"
        />
      </div>
    </div>
  );
};

export default SearchMobile;
