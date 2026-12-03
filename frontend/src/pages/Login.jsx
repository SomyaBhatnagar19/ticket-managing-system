
import { useState } from "react";

import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert
} from "@mui/material";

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

    return (

        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                bgcolor: "#f4f6fa"
            }}
        >

            <Paper
                elevation={3}
                sx={{
                    width: 380,
                    p: 4,
                    borderRadius: 3
                }}
            >

                <Typography variant="h4" fontWeight="bold" mb={1}>
                    UrbanVault
                </Typography>

                <Typography color="text.secondary" mb={3}>
                    Ticket Management System
                </Typography>

                <form onSubmit={handleSubmit}>

                    <TextField
                        fullWidth
                        label="Username"
                        margin="normal"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        margin="normal"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{ mt: 3, py: 1.3 }}
                    >
                        {loading ? "Please wait..." : "Login"}
                    </Button>

                </form>

            </Paper>

        </Box>
    );
}
