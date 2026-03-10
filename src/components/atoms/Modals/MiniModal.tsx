import React from 'react';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

const MiniModal: React.FC<Props> = ({ children}) => {
  return (
    <div className="bg-white border border-[#D1D1D1]  rounded-md  shadow-xs  overflow-hidden shadow-black/20 relative">
      <div>{children}</div>
    </div>
  );
};

export default MiniModal;
