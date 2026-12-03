import { useState } from "react";

import {
    Box,
    Paper,
    TextField,
    Button,
    Typography,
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

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setError("");

        try {

            await login(username, password);

            const user = await getCurrentUser();

            setUser(user);

        } catch {

            setError("Invalid username or password.");

        } finally {

            setLoading(false);

        }
    };

    return (

        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "#f5f6fa",
            }}
        >

            <Paper sx={{ p: 4, width: 380 }}>

                <Typography variant="h5" mb={1}>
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
                        <Alert severity="error">
                            {error}
                        </Alert>
                    )}

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={loading}
                        sx={{ mt: 3 }}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </Button>

                </form>

            </Paper>

        </Box>
    );
}