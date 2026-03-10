import React from "react";

interface ButtonWhiteProps {
  children: React.ReactNode;
  h?: string;                 
  w?: string;                 
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";

  load?: boolean;             
  succes?: boolean;           
}

const ButtonWhite: React.FC<ButtonWhiteProps> = ({
  children,
  h = "h-12",
  w = "w-full",
  disabled = false,
  onClick,
  type = "button",
  load = false,
  succes = false,
}) => {
  const isDisabled = disabled || load || succes;

  const defaultColor = "#FFFFFF";     // fondo blanco normal
  const successColor = "#22C55E";     // verde igual al ButtonRed
  const loadColor = "#FA280F";        // rojo igual al ButtonRed

  const bgColor = succes ? successColor : load ? loadColor : defaultColor;
  const borderColor = succes ? successColor : load ? loadColor : "border-gray-300";
  const textColor = succes || load ? "text-white" : "text-black";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
      }}
      className={`
        ${h} ${w}
        flex items-center justify-center gap-x-2.5 select-none bg-white px-4 py-2 text-sm border border-gray-300 rounded-full hover:!bg-gray-50 transition-all
        ${isDisabled ? "cursor-not-allowed" : "hover:bg-gray-50 cursor-pointer"}
        ${textColor}
      `}
    >
      {load ? (
        <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
      ) : succes ? (
        <span className="font-medium">Success</span>
      ) : (
        children
      )}
    </button>
  );
};

export default ButtonWhite;
