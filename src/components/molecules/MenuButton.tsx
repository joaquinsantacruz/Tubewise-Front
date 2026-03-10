import React from "react";
import OpenM from "@/assets/icons/mobile/notes.svg";
import CloseM from "@/assets/icons/mobile/close.svg";

interface props {
  open: boolean;
}

const MenuButton: React.FC<props> = ({ open }) => {
  return (
    <div className="border rounded-full cursor-pointer border-[#D1D1D1]  flex items-center justify-center h-10 w-10">
      <div className="h-4.5 w-4.5">
        <img
          className="w-full h-full object-contain"
          src={open ? CloseM : OpenM}
          alt="Menu button"
        />
      </div>
    </div>
  );
};

export default MenuButton;
