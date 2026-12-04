import { useState } from "react";

import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    CircularProgress
} from "@mui/material";
import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";

import { login, getCurrentUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

export default function Login() {

    const { setUser } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            await login(username, password);

            const user = await getCurrentUser();

            setUser(user);

        } catch (error) {

            setError(
                error.response?.data?.detail ||
                "Login failed. Check your credentials and backend."
            );

        } finally {
            setLoading(false);
        }
    };

    const inputSx = {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "#f8fafc",
            borderRadius: 2,
            "& fieldset": { borderColor: "#cbd5e1" },
            "&:hover fieldset": { borderColor: "#94a3b8" },
            "&.Mui-focused fieldset": { borderColor: "#4f46e5" }
        },
        "& .MuiInputLabel-root": {
            color: "#64748b",
            "&.Mui-focused": { color: "#4f46e5" }
        }
    };

    return (

        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#f4f6f9",
                px: 2,
                py: 4
            }}
        >

            <Paper
                elevation={0}
                sx={{
                    width: "100%",
                    maxWidth: 400,
                    p: { xs: 3, sm: 4 },
                    borderRadius: 3,
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)"
                }}
            >

                <Box display="flex" alignItems="center" gap={1.25} mb={1.5}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            backgroundColor: "#eef2ff",
                            color: "#4f46e5",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}
                    >
                        <ConfirmationNumberRoundedIcon fontSize="small" />
                    </Box>

                    <Typography
                        variant="h5"
                        component="h1"
                        sx={{
                            fontWeight: 700,
                            letterSpacing: "-0.02em",
                            color: "#0f172a"
                        }}
                    >
                        UrbanVault
                    </Typography>
                </Box>

                <Typography
                    variant="body2"
                    sx={{ color: "#64748b", mb: 3 }}
                >
                    Sign in to access the Ticket Management System
                </Typography>

                <form onSubmit={handleSubmit}>

                    <TextField
                        fullWidth
                        size="small"
                        label="Username"
                        margin="normal"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        autoComplete="username"
                        sx={{ ...inputSx, mt: 0, mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        size="small"
                        label="Password"
                        type="password"
                        margin="normal"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                        sx={{ ...inputSx, mt: 0, mb: 0.5 }}
                    />

                    {error && (
                        <Alert
                            severity="error"
                            sx={{ mt: 2, borderRadius: 2, fontSize: "0.85rem" }}
                        >
                            {error}
                        </Alert>
                    )}

                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{
                            mt: 2.5,
                            py: 1.2,
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: "0.95rem",
                            borderRadius: 2,
                            backgroundColor: "#4f46e5",
                            boxShadow: "0 1px 2px rgba(79, 70, 229, 0.25)",
                            "&:hover": {
                                backgroundColor: "#4338ca"
                            }
                        }}
                    >
                        {loading ? (
                            <Box display="flex" alignItems="center" gap={1}>
                                <CircularProgress size={18} sx={{ color: "#ffffff" }} />
                                <span>Signing in...</span>
                            </Box>
                        ) : (
                            "Login"
                        )}
                    </Button>

                </form>

            </Paper>

        </Box>
    );
}