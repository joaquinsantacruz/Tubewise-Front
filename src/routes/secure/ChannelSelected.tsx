import React from 'react';
import { Navigate } from 'react-router-dom';

interface props{
    children: React.ReactNode
}
const ChannelSelected: React.FC<props> = ({children}) => {
  const channelSelected = localStorage.getItem("lastSelectedChannel");
  if (!channelSelected) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default ChannelSelected;
