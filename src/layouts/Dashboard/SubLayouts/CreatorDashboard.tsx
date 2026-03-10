import React from "react";
import CreatorNavbar from "../../../components/organisms/Navbar";
import CreatorMobileNavbar from "../../../components/organisms/MobileNavbar";

const CreatorDashboard: React.FC = () => {
  return (
    <>
      <div className="max-lg:hidden">
        <CreatorNavbar />
      </div>
      <div className="lg:hidden">
        <CreatorMobileNavbar />
      </div>
    </>
  );
};

export default CreatorDashboard;
