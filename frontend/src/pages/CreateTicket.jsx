
import { useState } from "react";

import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";

import { createTicket } from "../services/ticketService";


export default function CreateTicket() {

    const navigate = useNavigate();

    const [client, setClient] = useState("");
    const [property, setProperty] = useState("");
    const [issues, setIssues] = useState("");
    const [floors, setFloors] = useState("");
    const [description, setDescription] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = {
                client: Number(client),
                property: Number(property),
                issues: issues.split(",").map(Number).filter(Boolean),
                floors: floors.split(",").map(Number).filter(Boolean),
                description: description
            };

            await createTicket(data);

            alert("Ticket created successfully!");

            navigate("/");

        } catch (err) {

            console.error(err);

            const responseData = err.response?.data;

                if (responseData) {
                    setError(
                        typeof responseData === "string"
                            ? responseData
                            : JSON.stringify(responseData, null, 2)
                    );
                } else {
                    setError("Unable to connect to the server. Check whether Django is running.");
                }

        } finally {

            setLoading(false);

        }
    };


    return (

        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f6fa" }}>

            <Navbar />

            <Box sx={{ maxWidth: 750, mx: "auto", p: 3 }}>

                <Paper sx={{ p: 4, borderRadius: 3 }}>

                    <Typography variant="h4" fontWeight="bold" mb={1}>
                        Create New Ticket
                    </Typography>

                    <Typography color="text.secondary" mb={3}>
                        Report a new issue
                    </Typography>

                    <form onSubmit={handleSubmit}>

                        <TextField
                            fullWidth
                            label="Client ID"
                            type="number"
                            margin="normal"
                            value={client}
                            onChange={(e) => setClient(e.target.value)}
                            required
                        />

                        <TextField
                            fullWidth
                            label="Property ID"
                            type="number"
                            margin="normal"
                            value={property}
                            onChange={(e) => setProperty(e.target.value)}
                            required
                        />

                        <TextField
                            fullWidth
                            label="Issue IDs"
                            placeholder="Example: 1, 2"
                            helperText="Enter issue IDs separated by commas"
                            margin="normal"
                            value={issues}
                            onChange={(e) => setIssues(e.target.value)}
                            required
                        />

                        <TextField
                            fullWidth
                            label="Floor IDs"
                            placeholder="Example: 1, 2"
                            helperText="Enter floor IDs separated by commas"
                            margin="normal"
                            value={floors}
                            onChange={(e) => setFloors(e.target.value)}
                            required
                        />

                        <TextField
                            fullWidth
                            label="Description"
                            multiline
                            rows={4}
                            margin="normal"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />

                        {error && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <Box display="flex" gap={2} mt={3}>

                            <Button
                                variant="outlined"
                                onClick={() => navigate("/")}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading}
                            >
                                {loading ? "Submitting..." : "Submit Ticket"}
                            </Button>

                        </Box>

                    </form>

                </Paper>

            </Box>

        </Box>
    );
}
