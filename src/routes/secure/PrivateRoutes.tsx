import React from 'react';
import { Navigate } from 'react-router-dom';
import { useToken } from '../../hooks/useSession';

interface props{
    children: React.ReactNode
}

const PrivateRoutes: React.FC<props> = ({ children }) => {
    const token = useToken();
    


    if (!token) {
        return <Navigate to="/login" replace />;
    }

  

    return children;
};

export default PrivateRoutes;
