import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { check_token } from "../services/auth.service";
import type { ReactNode } from "react";
import type { User } from "../types/user";

interface SessionContextType {
  token: string | null;
  id: string | null;
  user: User;
  onLogin: (jwt: string, id: string, user: User) => void;
  onLogout: () => void;
}

export const SessionContext = createContext<SessionContextType | undefined>(undefined);

interface SessionProviderProps {
  children: ReactNode;
}

export const SessionProvider: React.FC<SessionProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [id, setId] = useState<string | null>(localStorage.getItem("id"));
  const [user, setUser] = useState<User>({
    id: 0,
    name: "",
    email: "",
    profile_picture: "",
  });

  const navigate = useNavigate();

  const onLogout = useCallback(() => {
    localStorage.clear();
    setToken(null);
    setId(null);
    setUser({ id: 0, name: "", email: "", profile_picture: "" });
    navigate("/login");
  }, [navigate]);

  const onLogin = useCallback((jwt: string, id: string, user: User) => {
    localStorage.setItem("token", jwt);
    localStorage.setItem("id", id);
    setToken(jwt);
    setId(id);
    setUser(user);
  }, []);

  useEffect(() => {
    if (token) {
      check_token()
        .then((data) => {
          if (data.error) {
            onLogout();
          } else {
            onLogin(token, data.id, data.user);
          }
        })
        .catch(() => {
          onLogout();
        });
    }
  }, [token, onLogin, onLogout]);

  return (
    <SessionContext.Provider value={{ token, id, user, onLogin, onLogout }}>
      {children}
    </SessionContext.Provider>
  );
};
