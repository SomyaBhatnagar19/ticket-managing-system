import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const loadUser = async () => {

            const token = localStorage.getItem("access_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {

                const response = await api.get("accounts/me/");
                setUser(response.data);

            } catch {
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");

            } finally {
                setLoading(false);
            }
        };

        loadUser();

    }, []);

    return (
        <AuthContext.Provider
            value={{ user, setUser, loading }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);