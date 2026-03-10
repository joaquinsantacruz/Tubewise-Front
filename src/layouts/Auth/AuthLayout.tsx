import React from "react";
import { Outlet } from "react-router-dom";
import { ToastProvider } from "../../contexts/ToastContext";

const authLayout: React.FC = () => {
  return (
    <>
      <header></header>
      <main className="w-full">
        <ToastProvider>
          <Outlet />
        </ToastProvider>
      </main>
      <footer></footer>
    </>
  );
};

export default authLayout;
