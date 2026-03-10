import React, { useState } from "react";
import Tune from "@/assets/icons/tune.svg";
import { useClickOutside } from "../../hooks/useClickOutside";
import Guider from "./Guider";

interface Prop {
  children?: React.ReactElement<{ onClose?: () => void }>;
  title: string;
  onCloseFilters?: () => void;
  showFilters?: boolean;
}

const TitleSection: React.FC<Prop> = ({
  children,
  onCloseFilters,
  showFilters = true,
}) => {
  const [openFilters, setOpenFilters] = useState<boolean>(false);
  const filterRef = useClickOutside(() => setOpenFilters(false));
  const [openGuider, setOpenGuider] = useState<boolean>(false);
  const handleFilter = () => {
    setOpenFilters(!openFilters);
  };

  const handleClose = () => {
    setOpenFilters(false);
    onCloseFilters?.();
  };

  return (
    <div ref={filterRef} className="flex items-center gap-x-3">
      {/* Botón de filtros */}
      {showFilters && (
        <div
          onClick={handleFilter}
          onMouseEnter={() => setOpenGuider(true)}
          onMouseLeave={() => setOpenGuider(false)}
          className={`select-none relative border rounded-full cursor-pointer ${
            openFilters ? "border-[#FF3F28]" : "border-[#D1D1D1]"
          } bg-white flex items-center justify-center h-10 w-10 flex-shrink-0`}
        >
          <div className="h-4.5 w-4.5">
            <img
              className="w-full h-full object-contain"
              src={Tune}
              alt="tune"
            />
          </div>
          <Guider
            show={openGuider}
            position="left-1/2 bottom-[-30px] -translate-x-1/2"
          >
            <p>Filters</p>
          </Guider>
        </div>
      )}

      {/* Componente del filtro desplegable */}
      {showFilters && openFilters && React.isValidElement(children) && (
        <div className="flex-shrink-0 right-0 top-0 absolute">
          {React.cloneElement(children, {
            onClose: handleClose,
          })}
        </div>
      )}
    </div>
  );
};

export default TitleSection;
