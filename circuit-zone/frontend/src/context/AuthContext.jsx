import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const API_URL = "http://localhost:5000/api/auth";

    // Setup axios defaults for credentials
    axios.defaults.withCredentials = true;

    const checkAuth = async () => {
        try {
            const response = await axios.get(`${API_URL}/check-auth`);
            if (response.data.success) {
                setUser(response.data.user);
                setIsAuthenticated(true);
            } else {
                setUser(null);
                setIsAuthenticated(false);
            }
        } catch (error) {
            console.log("Error checking auth:", error);
            setUser(null);
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (email, password) => {
        const response = await axios.post(`${API_URL}/login`, { email, password });
        setUser(response.data.user);
        setIsAuthenticated(true);
        return response.data;
    };

    const register = async (name, email, password, role) => {
        const response = await axios.post(`${API_URL}/register`, { name, email, password, role });
        return response.data;
    };

    const logout = async () => {
        try {
            await axios.post(`${API_URL}/logout`);
            setUser(null);
            setIsAuthenticated(false);
        } catch (error) {
            console.error("Logout error", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
