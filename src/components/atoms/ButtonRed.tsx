import React from 'react';

interface ButtonRedProps {
  children: React.ReactNode;
  h?: string;
  w?: string;
  load?: boolean;
  succes?: boolean;
}

const ButtonRed: React.FC<ButtonRedProps> = ({
  children,
  h = 'h-12',
  w = 'w-full',
  load = false,
  succes = false,
}) => {
  const isDisabled = load || succes;

  return (
    <button
      disabled={isDisabled}
      className={`
        ${h} ${w}
        flex items-center justify-center text-sm
        rounded-full border transition-all
        ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}
        ${load ? 'bg-[#FA280F] text-white border-[#FF3F28]' : ''}
        ${succes ? 'bg-[#22C55E] text-white border-[#22C55E]' : ''}
        ${!load && !succes ? 'bg-[#FA280F] text-white border-[#FF3F28] hover:bg-white hover:text-[#FA280F]' : ''}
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
