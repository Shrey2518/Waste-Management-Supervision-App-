import React, { useState, useEffect, createContext, useContext } from "react";
import "./App.css";

const AuthContext = createContext();
const NotificationContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const storedUser = localStorage.getItem("sw_user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);
        } catch {
          localStorage.removeItem("sw_user");
        }
      }
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timeout);
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const userData = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        name: email.split("@")[0].replace(/[._]/g, " "),
        avatar: email.charAt(0).toUpperCase(),
        role: "Supervisor",
        department: "Waste Management",
      };
      localStorage.setItem("sw_user", JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("sw_user");
    setUser(null);
    setIsAuthenticated(false);
  };

  const register = async (name, email, password) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const userData = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        name,
        avatar: name.charAt(0).toUpperCase(),
        role: "User",
        department: "Waste Management",
      };
      localStorage.setItem("sw_user", JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (message, type = "info", duration = 4000) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => removeNotification(id), duration);
    }
    return id;
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification must be used within NotificationProvider");
  return ctx;
};

import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Register from "./components/Register";
import MapPage from "./components/MapPage";
import Complaint from "./components/Complaint";
import Schedule from "./components/Schedule";
import NotificationContainer from "./components/NotificationContainer";

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [page, setPage] = useState("dashboard");

  if (isLoading) {
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        minHeight: "100vh", background: "var(--bg-dark)",
      }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return page === "register"
      ? <Register setPage={setPage} />
      : <Login setPage={setPage} />;
  }

  return (
    <div className="layout">
      <Sidebar setPage={setPage} currentPage={page} />
      <div className="content">
        {page === "dashboard" && <Dashboard />}
        {page === "map" && <MapPage />}
        {page === "complaint" && <Complaint />}
        {page === "schedule" && <Schedule />}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppContent />
        <NotificationContainer />
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;