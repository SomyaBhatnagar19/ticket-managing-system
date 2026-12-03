
import { useEffect, useState } from "react";

import {
    Box,
    Paper,
    Typography,
    Button,
    TextField,
    Chip,
    CircularProgress,
    Alert
} from "@mui/material";

import { useParams, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";

import {
    getTicket,
    addComment,
    resolveTicket
} from "../services/ticketService";

import { useAuth } from "../context/AuthContext";


export default function TicketDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const { user } = useAuth();

    const [ticket, setTicket] = useState(null);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTicket = async () => {

        try {
            const response = await getTicket(id);
            setTicket(response);
        } catch (err) {
            console.error(err);
            setError("Unable to load ticket.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTicket();
    }, [id]);

    const handleComment = async () => {

        if (!comment.trim()) return;

        try {
            await addComment(id, comment);
            setComment("");
            await fetchTicket();
        } catch (err) {
            setError("Unable to add comment.");
        }
    };

    const handleResolve = async () => {

        try {
            await resolveTicket(id);
            await fetchTicket();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to resolve ticket."
            );
        }
    };

    if (loading) {
        return (
            <Box p={5} textAlign="center">
                <CircularProgress />
            </Box>
        );
    }

    if (!ticket) {
        return (
            <Box p={4}>
                <Alert severity="error">
                    {error || "Ticket not found."}
                </Alert>
                <Button onClick={() => navigate("/")}>
                    Back to Dashboard
                </Button>
            </Box>
        );
    }

    const isClient = user?.role === "CLIENT";

    return (

        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f6fa" }}>

            <Navbar />

            <Box sx={{ maxWidth: 1000, mx: "auto", p: 3 }}>

                <Button onClick={() => navigate("/")}>
                    ← Back to Dashboard
                </Button>

                <Paper sx={{ p: 4, mt: 2 }}>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >

                        <Typography variant="h4" fontWeight="bold">
                            {ticket.ticket_number || `Ticket #${ticket.id}`}
                        </Typography>

                        <Chip
                            label={ticket.status}
                            color={ticket.status === "CLOSED" ? "success" : "warning"}
                        />

                    </Box>

                    <Typography variant="h6" mb={2}>
                        Ticket Information
                    </Typography>

                    <Typography mb={1}>
                        <b>Description:</b> {ticket.description || "-"}
                    </Typography>

                    <Typography mb={1}>
                        <b>Department:</b>{" "}
                        {typeof ticket.department === "object"
                            ? ticket.department?.name
                            : ticket.department || "-"}
                    </Typography>

                    <Typography mb={1}>
                        <b>Created At:</b>{" "}
                        {ticket.created_at
                            ? new Date(ticket.created_at).toLocaleString()
                            : "-"}
                    </Typography>

                    <Typography mb={3}>
                        <b>Assigned Worker:</b>{" "}
                        {ticket.assigned_worker?.username || "-"}
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    {isClient && ticket.status !== "CLOSED" && (

                        <Button
                            variant="contained"
                            color="success"
                            onClick={handleResolve}
                        >
                            Mark as Resolved
                        </Button>

                    )}

                </Paper>


                <Paper sx={{ p: 4, mt: 3 }}>

                    <Typography variant="h6" mb={2}>
                        Activity History
                    </Typography>

                    {(ticket.activities || []).map((activity) => (

                        <Box
                            key={activity.id}
                            sx={{
                                borderLeft: "3px solid #1976d2",
                                pl: 2,
                                mb: 2
                            }}
                        >

                            <Typography fontWeight="bold">
                                {activity.activity_type}
                            </Typography>

                            <Typography>
                                {activity.description}
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {activity.created_at
                                    ? new Date(activity.created_at).toLocaleString()
                                    : ""}
                            </Typography>

                        </Box>

                    ))}

                    {(ticket.activities || []).length === 0 && (
                        <Typography color="text.secondary">
                            No activity history available.
                        </Typography>
                    )}

                </Paper>


                <Paper sx={{ p: 4, mt: 3 }}>

                    <Typography variant="h6" mb={2}>
                        Add Comment
                    </Typography>

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Write your comment..."
                    />

                    <Button
                        variant="contained"
                        sx={{ mt: 2 }}
                        onClick={handleComment}
                    >
                        Submit Comment
                    </Button>

                </Paper>

            </Box>

        </Box>
    );
}
