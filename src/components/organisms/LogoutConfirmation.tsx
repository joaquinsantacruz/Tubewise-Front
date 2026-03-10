import React from "react";
import ButtonRed from "../atoms/ButtonRed";
import { useLogOut } from "../../hooks/useSession";
import { useModal } from "../../hooks/useModal";

const LogoutConfirmation: React.FC = () => {
  const logout = useLogOut();
  const { closeModal } = useModal();

  const handleConfirmLogout = () => {
    logout();
    closeModal();
  };

  const handleCancel = () => {
    closeModal();
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Confirm Logout
        </h3>
        <p className="text-sm text-gray-600">
          Are you sure you want to logout? You will need to sign in again to access your account.
        </p>
      </div>
      
      <div className="flex gap-3 justify-end">
        <button
          onClick={handleCancel}
          className="px-4 py-2 text-sm border border-gray-300 rounded-full cursor-pointer hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <ButtonRed click={handleConfirmLogout} w="w-24" h="h-9">
          Logout
        </ButtonRed>
      </div>
    </div>
  );
};

export default LogoutConfirmation; 