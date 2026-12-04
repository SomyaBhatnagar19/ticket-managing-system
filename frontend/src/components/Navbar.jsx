
import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    Button,
    Chip
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { logout } from "../services/authService";

export default function Navbar() {

    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        setUser(null);
        navigate("/");
    };

    return (

        <AppBar position="static" color="inherit" elevation={1}>

            <Toolbar>

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{ flexGrow: 1, color: "#183153" }}
                >
                    Ticket Management System
                </Typography>

                <Box display="flex" alignItems="center" gap={2}>

                    <Typography variant="body2">
                        {user?.username}
                    </Typography>

                    <Chip
                        label={user?.role}
                        size="small"
                        color="primary"
                    />

                    <Button onClick={handleLogout}>
                        Logout
                    </Button>

                </Box>

            </Toolbar>

        </AppBar>
    );
}
