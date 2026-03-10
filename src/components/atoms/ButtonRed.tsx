import React from 'react';

interface ButtonRedProps {
  children: React.ReactNode;
  h?: string;
  w?: string;
  load?: boolean;
  succes?: boolean;
  click?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  color?: string;
}

const ButtonRed: React.FC<ButtonRedProps> = ({
  children,
  h = 'h-12',
  w = 'w-full',
  load = false,
  succes = false,
  click,
  type = "submit",
  color = 'red',
  disabled = false
}) => {
  const isDisabled = load || succes || disabled;

  const defaultColor = '#FA280F';
  const successColor = '#22C55E';

  const bgColor = succes
    ? successColor
    : load
    ? color || defaultColor
    : color || defaultColor;
  const borderColor = succes
    ? successColor
    : load
    ? color || defaultColor
    : color || defaultColor;

  return (
    <button
      type={type}
      onClick={click}
      disabled={isDisabled}
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor
      }}
      className={`
        ${h} ${w}
        flex items-center gap-x-2.5 justify-center text-sm
        rounded-full border transition-all
        ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}
        ${load ? 'bg-[#FA280F] text-white border-[#FF3F28]' : ''}
        ${succes ? 'bg-[#22C55E] text-white border-[#22C55E]' : ''}
        ${!load && !succes ? 'bg-[#FA280F] text-white border-[#FF3F28] hover:opacity-85' : ''}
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

export default ButtonRed;