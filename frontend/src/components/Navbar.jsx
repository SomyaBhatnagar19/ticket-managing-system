import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    Button,
    Avatar
} from "@mui/material";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { logout } from "../services/authService";

export default function Navbar() {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const displayName =
        user?.full_name || user?.name || user?.username || "User";

    const initial = displayName.charAt(0).toUpperCase();

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            setUser(null);
            navigate("/");
        }
    };

    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                backgroundColor: "#ffffff",
                color: "#0f172a",
                borderBottom: "1px solid #e2e8f0"
            }}
        >
            <Toolbar
                sx={{
                    minHeight: 64,
                    px: { xs: 2, sm: 4 },
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                }}
            >
                {/* Left: Brand Title */}
                <Box
                    onClick={() => navigate("/")}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.25,
                        cursor: "pointer",
                        userSelect: "none"
                    }}
                >
                    <Box
                        sx={{
                            width: 34,
                            height: 34,
                            borderRadius: 2,
                            backgroundColor: "#eff6ff",
                            color: "#1d4ed8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}
                    >
                        <ConfirmationNumberRoundedIcon fontSize="small" />
                    </Box>

                    <Typography
                        variant="h6"
                        component="div"
                        sx={{
                            fontWeight: 700,
                            fontSize: { xs: "1rem", sm: "1.15rem" },
                            letterSpacing: "-0.015em",
                            color: "#0f172a"
                        }}
                    >
                        Ticket Management System
                    </Typography>
                </Box>

                {/* Right: Logged-in User Name + Logout Button */}
                {user && (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: { xs: 1.5, sm: 2.5 }
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1
                            }}
                        >
                            <Avatar
                                sx={{
                                    width: 30,
                                    height: 30,
                                    fontSize: "0.8rem",
                                    fontWeight: 600,
                                    backgroundColor: "#1d4ed8",
                                    color: "#ffffff"
                                }}
                            >
                                {initial}
                            </Avatar>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 600,
                                    color: "#1e293b",
                                    maxWidth: { xs: 110, sm: 200 },
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis"
                                }}
                            >
                                {displayName}
                            </Typography>
                        </Box>

                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<LogoutRoundedIcon fontSize="small" />}
                            onClick={handleLogout}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                borderColor: "#cbd5e1",
                                color: "#334155",
                                px: 1.5,
                                py: 0.6,
                                "&:hover": {
                                    borderColor: "#dc2626",
                                    backgroundColor: "#fef2f2",
                                    color: "#dc2626"
                                }
                            }}
                        >
                            Logout
                        </Button>
                    </Box>
                )}
            </Toolbar>
        </AppBar>
    );
}