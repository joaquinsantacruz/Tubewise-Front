import { useState } from "react";
import profilePlaceholder from "../../assets/profile-placeholder.png";
import CircularLoader from "../atoms/Loaders/CircularLoader";
import { useClickOutside } from "../../hooks/useClickOutside";
import CloseIcon from "../../assets/icons/mobile/close.svg";

interface User {
  id: number | string;
  name: string;
  profile_picture?: string | null;
  role?: string;
}

interface CollaboratorDropdownProps {
  users: User[];
  value: number | string | null;
  onChange: (value: number | string | null) => void;
  loading?: boolean;
}

export default function CollaboratorDropdown({
  users,
  value,
  onChange,
  loading = false,
}: CollaboratorDropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useClickOutside(() => setOpen(false));

  const handleSelect = (user: User | null) => {
    onChange(user?.id ?? null);
    setOpen(false);
  };

  const selectedUser = users.find((u) => u.id === value) ?? null;

  return (
    <div
      ref={dropdownRef}
      className="flex inter relative flex-col items-start gap-y-[12px]"
    >
      <label className="text-sm sr-only">Collaborator</label>
      <div className="relative w-full">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="rounded-[100px] border cursor-pointer justify-between border-[#D1D1D1] flex text-sm w-full px-4 py-2.5 bg-white appearance-none"
        >
          {selectedUser ? (
            <>
              <div className="flex items-center bg-gray-100 px-2 py-1 rounded-full">
                <img
                  src={selectedUser.profile_picture || profilePlaceholder}
                  alt={selectedUser.name}
                  className="w-6 h-6 rounded-full mr-2 object-cover"
                />
                <span className="flex items-center gap-2 ">
                  {selectedUser.name}
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(null);
                    }}
                    className="text-gray-400 hover:text-red-500 text-xs ml-2"
                    aria-label="Clear selection"
                    title="Clear selection"
                  >
                    <img src={CloseIcon} alt="Clear" className="w-2 h-2" />
                  </span>
                </span>
              </div>
            </>
          ) : (
            <span className="text-gray-400">Select collaborator</span>
          )}
          <svg
            className={`w-5 h-5 ml-2 transition-transform ${
              open ? "rotate-180" : "rotate-0"
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {open && (
          <ul
            className="absolute left-0 top-full mt-2 z-[9999] w-full bg-white border border-[#D1D1D1] rounded-xl shadow max-h-60 overflow-auto"
            style={{ minWidth: "max-content" }}
          >
            {loading ? (
              <li className="flex justify-center items-center py-4">
                <CircularLoader size={24} />
              </li>
            ) : users.length === 0 ? (
              <li className="text-center text-gray-400 py-4">
                No collaborators found
              </li>
            ) : (
              users.map((user) => (
                <li
                  key={user.id}
                  className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSelect(user)}
                >
                  <img
                    src={user.profile_picture || profilePlaceholder}
                    alt={user.name}
                    className="w-6 h-6 rounded-full mr-2 object-cover"
                  />
                  <span className="text-sm">{user.name}</span>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
