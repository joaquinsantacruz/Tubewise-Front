import React from "react";
import { Link, useLocation } from "react-router-dom";

interface LinkNav {
  image: string;
  image_fill: string;
  route: string;
  text: string;
}

const LinkNav: React.FC<LinkNav> = ({ image, image_fill, route, text }) => {
  const location = useLocation();
  const isActive = location.pathname === route;

  return (
    <Link
      to={route}
      className={`w-full px-4 py-2.5 text-[13px] flex items-center inter gap-4 transition-all rounded-full
      ${
        isActive
          ? "bg-[#FA280F] text-white"
          : "text-[#454545] hover:bg-gray-100"
      }`}
    >
      <img
        src={isActive ? image_fill || image : image}
        alt={text}
        className="w-4.5 h-4.5"
      />
      <span className="font-medium">{text}</span>
    </Link>
  );
};

export default LinkNav;
