"use client"
import { createContext, useContext, useState, useEffect } from "react";
import { getMe, logOutMe } from "@/services/authApis";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [initialized, setInitialized] = useState(false);
    const router = useRouter();
    const { showToast } = useToast();
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    const fetchUser = async () => {
        try {
            const res = await getMe();
            if (res && res.success && res.user) {
                setLoggingOut(false);
                setUser(res.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
            setInitialized(true);
        }
    };

    useEffect(() => {
        const id = setTimeout(() => {
            fetchUser();
        }, 0);
        return () => clearTimeout(id);
    }, [])


    const logout = async () => {
        try {
            const res = await logOutMe();
            if (!res?.success) {
                showToast("error", res?.message || "Something went wrong while logging out.");
                return;
            }

            setLoggingOut(true);
            setUser(null);
            router.push("/")
            showToast("success", "Logged out successfully. See you soon!");

        } catch {
            showToast("error", "Something went wrong while logging out.");
        }
    }

    return <AuthContext.Provider value={{ user, setUser, loading, loggingOut, logout, initialized, fetchUser }}>
        {children}
    </AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext);
