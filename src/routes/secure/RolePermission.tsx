import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useChannel } from "../../contexts/ChannelContext";

interface Props {
  children: React.ReactNode;
}

const RolePermission: React.FC<Props> = ({ children }) => {
  const { channelRole } = useChannel();
  const location = useLocation();

  const restrictedRoutesForCollaborator = ["/ideas", "/production"];

  const isCollaborator = channelRole === "collaborator";

  if (
    isCollaborator &&
    restrictedRoutesForCollaborator.some((path) =>
      location.pathname.startsWith(path)
    )
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default RolePermission;
