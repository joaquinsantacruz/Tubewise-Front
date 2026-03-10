
import { useContext } from "react";
import { SessionContext } from "../contexts/SessionContext";

const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
};

export const useLogin = () => useSession().onLogin;
export const useLogOut = () => useSession().onLogout;
export const useToken = () => useSession().token;
export const useUser = () => useSession().user;
export const useId = () => useSession().id;
