import React, { useState } from "react";
import InputSingleSelect from "../atoms/InputSingleSelect";
import ButtonRed from "../atoms/ButtonRed";
import ButtonWhite from "../atoms/ButtonWhite";
import { changeUserRole } from "../../services/roles.service";
import { useModal } from "../../hooks/useModal";
import { useChannel } from "../../contexts/ChannelContext";

interface RoleChangeModalProps {
  user: string;
  id: number;
  currentRole?: string;
}

const roleOptions = [
  { value: "collaborator", label: "Collaborator" },
  { value: "assistant_manager", label: "Assistant Manager" },
];

const RoleChangeModal: React.FC<RoleChangeModalProps> = ({
  user,
  id,
  currentRole,
}) => {
  const [selectedRole, setSelectedRole] = useState<string | number | null>(
    currentRole || null
  );
  const {channelsSelected, setMembers} = useChannel();
  const [error, setError] = useState<string | null>(null);
  const { closeModal } = useModal();

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedRole) {
      setError("You must select a role");
      return;
    }

    try {
      await changeUserRole(id, selectedRole.toString());
      if(channelsSelected){
        await setMembers(channelsSelected.id)
      }
      closeModal();
    } catch (err) {
      console.error("Error changing user role:", err);
      setError("An error occurred while updating the role");
    }
  };

  return (
    <>
      <p className="text-lg mt-5 mb-4">
        You are editing the permissions of:{" "}
        <span className="font-semibold text-gray-800">{user}</span>
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <InputSingleSelect
          label="User Role"
          placeholder="Select role"
          options={roleOptions}
          value={selectedRole}
          onChange={(val) => {
            setSelectedRole(val);
            setError(null);
          }}
          error={error || undefined}
        />

        <div className="flex justify-end gap-3 mt-3">
          <ButtonWhite onClick={closeModal}>Cancel</ButtonWhite>
          <ButtonRed type="submit">Save changes</ButtonRed>
        </div>
      </form>
    </>
  );
};

export default RoleChangeModal;
