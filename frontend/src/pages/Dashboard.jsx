
import { useEffect, useState } from "react";

import {
    Box,
    Typography,
    Button,
    Paper,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Chip,
    Tabs,
    Tab,
    CircularProgress,
    Alert
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";

import { getTickets } from "../services/ticketService";


export default function Dashboard() {

    const navigate = useNavigate();

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [tab, setTab] = useState("open");

    const fetchTickets = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await getTickets({
                tab: tab,
                ordering: "-created_at"
            });

            // DRF paginated response
            setTickets(
                Array.isArray(response)
                    ? response
                    : response.results || []
            );

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Unable to load tickets. Check your backend."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchTickets();
    }, [tab]);


    return (

        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f6fa" }}>

            <Navbar />

            <Box sx={{ p: { xs: 2, md: 4 } }}>

                {/* Header */}

                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={4}
                    flexWrap="wrap"
                    gap={2}
                >

                    <Box>
                        <Typography variant="h4" fontWeight="bold">
                            Dashboard
                        </Typography>

                        <Typography color="text.secondary">
                            Manage and track your tickets
                        </Typography>
                    </Box>

                    <Button
                        variant="contained"
                        onClick={() => navigate("/create")}
                    >
                        + Create New Ticket
                    </Button>

                </Box>


                {/* Tabs */}

                <Paper sx={{ mb: 3 }}>

                    <Tabs
                        value={tab}
                        onChange={(e, value) => setTab(value)}
                    >

                        <Tab label="Open Tickets" value="open" />

                        <Tab label="Closed Tickets" value="closed" />

                    </Tabs>

                </Paper>


                {/* Ticket Table */}

                <Paper sx={{ p: 3 }}>

                    <Typography variant="h6" mb={3}>
                        {tab === "open" ? "Open Tickets" : "Closed Tickets"}
                    </Typography>

                    {loading ? (

                        <Box textAlign="center" p={4}>
                            <CircularProgress />
                            <Typography mt={2}>
                                Loading tickets...
                            </Typography>
                        </Box>

                    ) : error ? (

                        <Alert severity="error">
                            {error}
                        </Alert>

                    ) : (

                        <Table>

                            <TableHead>

                                <TableRow>
                                    <TableCell>Ticket ID</TableCell>
                                    <TableCell>Department</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell>Created At</TableCell>
                                </TableRow>

                            </TableHead>

                            <TableBody>

                                {tickets.map((ticket) => (

                                    <TableRow
                                        key={ticket.id}
                                        hover
                                        sx={{ cursor: "pointer" }}
                                        onClick={() =>
                                            navigate(`/tickets/${ticket.id}`)
                                        }
                                    >

                                        <TableCell>
                                            {ticket.ticket_number || ticket.id}
                                        </TableCell>

                                        <TableCell>
                                            {typeof ticket.department === "object"
                                                ? ticket.department?.name
                                                : ticket.department || "-"}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={ticket.status}
                                                size="small"
                                                color={
                                                    ticket.status === "CLOSED"
                                                        ? "success"
                                                        : "warning"
                                                }
                                            />
                                        </TableCell>

                                        <TableCell>
                                            {ticket.description}
                                        </TableCell>

                                        <TableCell>
                                            {ticket.created_at
                                                ? new Date(ticket.created_at).toLocaleDateString()
                                                : "-"}
                                        </TableCell>

                                    </TableRow>

                                ))}

                                {tickets.length === 0 && (

                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            No tickets found.
                                        </TableCell>
                                    </TableRow>

                                )}

                            </TableBody>

                        </Table>

                    )}

                </Paper>

            </Box>

        </Box>
    );
}
