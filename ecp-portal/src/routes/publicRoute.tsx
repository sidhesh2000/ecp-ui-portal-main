import type { JSX } from 'react';
import { Navigate } from 'react-router-dom';

interface PublicRouteProps{
    children:JSX.Element
}

const PublicRoute = ({ children }:PublicRouteProps) => {
    const isUserData=localStorage.getItem('userAuthData');
    const userPermissionData=localStorage.getItem("userPermission");
   if(isUserData && userPermissionData) {
    return <Navigate to="/dashboard" replace/>
   }
  return children
}

export default PublicRoute;
