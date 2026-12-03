import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateTicket from "./pages/CreateTicket";
import TicketDetails from "./pages/TicketDetails";

function AppRoutes() {

    const { user, loading } = useAuth();

    if (loading) return <div>Loading...</div>;

    if (!user) return <Login />;

    return (

        <Routes>

            <Route path="/" element={<Dashboard />} />

            <Route path="/create" element={<CreateTicket />} />

            <Route path="/tickets/:id" element={<TicketDetails />} />

            <Route path="*" element={<Navigate to="/" />} />

        </Routes>
    );
}

export default function App() {

    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}