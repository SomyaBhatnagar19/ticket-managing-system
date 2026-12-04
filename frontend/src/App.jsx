
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateTicket from "./pages/CreateTicket";
import TicketDetails from "./pages/TicketDetails";

import { CircularProgress, Box } from "@mui/material";


function AppRoutes() {

    const { user, loading } = useAuth();

    if (loading) {
        return (
            <Box
              sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  minHeight: "100vh"
              }}
            >
              <CircularProgress />
          </Box>
        );
    }

    return (

        <Routes>

            <Route
                path="/login"
                element={user ? <Navigate to="/" /> : <Login />}
            />

            <Route
                path="/"
                element={user ? <Dashboard /> : <Navigate to="/login" />}
            />

            <Route
                path="/create"
                element={user ? <CreateTicket /> : <Navigate to="/login" />}
            />

            <Route
                path="/tickets/:id"
                element={user ? <TicketDetails /> : <Navigate to="/login" />}
            />

            <Route
                path="*"
                element={<Navigate to="/" />}
            />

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
