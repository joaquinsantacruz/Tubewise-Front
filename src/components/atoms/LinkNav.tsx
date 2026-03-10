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
  const isActive = route === "/production"
    ? location.pathname.startsWith("/production")
    : location.pathname === route;

  return (
    <Link
      to={route}
      className={`w-full px-4 py-2 text-[15px] flex items-center inter gap-4 transition-all rounded-full
      ${
        isActive
          ? "bg-[#FA280F] text-white"
          : "text-black hover:bg-gray-200"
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
