import { createContext, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import type { ReactNode } from "react";
import type { User } from "../types/user";

interface JWTDecoded {
  exp: number;
  sub: string;
  [key: string]: any;
}

interface SessionContextType {
  token: string | null;
  refreshToken: string | null;
  id: string | null;
  user: User;
  onLogin: (jwt: string, refresh_token: string, id: string, user: User) => void;
  onLogout: () => void;
  updateUser: (user: User) => void;
}

export const SessionContext = createContext<SessionContextType | undefined>(
  undefined
);

let _setTokenExternally: ((token: string) => void) | null = null;

export const updateSessionToken = (newToken: string) => {
  if (_setTokenExternally) {
    _setTokenExternally(newToken);
  }
};

interface SessionProviderProps {
  children: ReactNode;
}

export const SessionProvider: React.FC<SessionProviderProps> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [id, setId] = useState<string | null>(localStorage.getItem("id"));
  const [refreshToken, setRefreshToken] = useState<string | null>(
    localStorage.getItem("refresh_token")
  );
  const [user, setUser] = useState<User>({
    id: 0,
    name: "",
    email: "",
    profile_picture: "",
  });

  useEffect(() => {
    _setTokenExternally = setToken;
    return () => {
      _setTokenExternally = null;
    };
  }, []);

  const navigate = useNavigate();

  const onLogout = useCallback(() => {
    localStorage.clear();
    setToken(null);
    setId(null);
    setRefreshToken(null);
    setUser({ id: 0, name: "", email: "", profile_picture: "" });
    navigate("/login");
  }, [navigate]);

  const onLogin = useCallback(
    (jwt: string, refresh_token: string, id: string, user: User) => {
      localStorage.setItem("token", jwt);
      localStorage.setItem("refresh_token", refresh_token);
      localStorage.setItem("id", id);
      localStorage.setItem("user", JSON.stringify(user));

      setToken(jwt);
      setId(id);
      setRefreshToken(refresh_token);
      setUser(user);
    },
    []
  );

  const updateUser = useCallback((updatedUser: User) => {
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  useEffect(() => {
    if (!token) return;

    try {
      const decoded: JWTDecoded = jwtDecode(token);
      const currentTime = Math.floor(Date.now() / 1000);

      if (decoded.exp < currentTime) {
        console.warn("Token expired");
      } else {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);

          if (decoded.sub !== parsedUser.email) {
            console.warn("Token does not match with user");
            onLogout();
          } else {
            setUser(parsedUser);
          }
        }
      }
    } catch (err) {
      console.error("Invalid Token:", err);
      onLogout();
    }
  }, [token, onLogout]);

  return (
    <SessionContext.Provider value={{ token, refreshToken, id, user, onLogin, onLogout, updateUser }}>
      {children}
    </SessionContext.Provider>
  );
};
