import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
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
    TableContainer,
    Chip,
    Tabs,
    Tab,
    CircularProgress,
    Alert,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    InputAdornment,
    Divider
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getTickets } from "../services/ticketService";

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [tab, setTab] = useState("open");
    const canCreateTicket = !["WORKER", "FACILITY_MANAGER"].includes(user?.role);
    const [search, setSearch] = useState("");
    const [clientFilter, setClientFilter] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [managerFilter, setManagerFilter] = useState("");
    const [ordering, setOrdering] = useState("-created_at");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        count: 0,
        next: null,
        previous: null
    });

    const hasActiveFilters = Boolean(
        search.trim() || clientFilter || departmentFilter || managerFilter
    );

    const handleResetFilters = () => {
        setSearch("");
        setClientFilter("");
        setDepartmentFilter("");
        setManagerFilter("");
        setPage(1);
    };

    const fetchTickets = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getTickets({
                tab,
                search: search.trim() || undefined,
                client: clientFilter || undefined,
                department: departmentFilter || undefined,
                facility_manager: managerFilter || undefined,
                ordering,
                page
            });

            const list = Array.isArray(response)
                ? response
                : response?.results || [];

            setTickets(list);
            setPagination({
                count: Array.isArray(response) ? list.length : response?.count || 0,
                next: Array.isArray(response) ? null : response?.next || null,
                previous: Array.isArray(response) ? null : response?.previous || null
            });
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
    }, [tab, search, clientFilter, departmentFilter, managerFilter, ordering, page]);

    const handleTabChange = (_, value) => {
        setTab(value);
        setPage(1);
    };

    const softSurfaceSx = {
        backgroundColor: "#ffffff",
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)"
    };

    const inputSx = {
        "& .MuiOutlinedInput-root": {
            backgroundColor: "#f8fafc",
            borderRadius: 2,
            height: 42,
            "& fieldset": { borderColor: "#cbd5e1" },
            "&:hover fieldset": { borderColor: "#94a3b8" },
            "&.Mui-focused fieldset": { borderColor: "#4f46e5" }
        },
        "& .MuiInputLabel-root": {
            fontSize: "0.875rem",
            color: "#64748b",
            "&.Mui-focused": { color: "#4f46e5" }
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: "#f4f6f9", color: "#0f172a" }}>
            <Navbar />

            <Box sx={{ maxWidth: 1360, mx: "auto", px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2.5, md: 4 } }}>
                {/* Header */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: { xs: "flex-start", sm: "center" },
                        mb: 3,
                        flexWrap: "wrap",
                        gap: 2
                    }}
                >
                    <Box>
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 700,
                                fontSize: { xs: "1.5rem", sm: "1.85rem" },
                                letterSpacing: "-0.02em",
                                color: "#0f172a"
                            }}
                        >
                            Dashboard
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
                            Manage and track your tickets
                        </Typography>
                    </Box>

                    {canCreateTicket && (
                        <Button
                            variant="contained"
                            startIcon={<AddRoundedIcon />}
                            onClick={() => navigate("/create")}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                px: 2.25,
                                py: 1,
                                backgroundColor: "#4f46e5",
                                boxShadow: "0 1px 2px rgba(79, 70, 229, 0.25)",
                                "&:hover": {
                                    backgroundColor: "#4338ca"
                                }
                            }}
                        >
                            Create New Ticket
                        </Button>
                    )}
                </Box>

                {/* Tabs */}
                <Paper elevation={0} sx={{ ...softSurfaceSx, mb: 2.5, px: 1 }}>
                    <Tabs
                        value={tab}
                        onChange={handleTabChange}
                        sx={{
                            "& .MuiTabs-indicator": {
                                height: 3,
                                borderRadius: "3px 3px 0 0",
                                backgroundColor: "#4f46e5"
                            },
                            "& .MuiTab-root": {
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: "0.9rem",
                                color: "#64748b",
                                minHeight: 48,
                                px: 2.5,
                                "&.Mui-selected": {
                                    color: "#4f46e5"
                                }
                            }
                        }}
                    >
                        <Tab label="Open Tickets" value="open" />
                        <Tab label="Closed Tickets" value="closed" />
                    </Tabs>
                </Paper>

                {/* Filters & Search */}
                <Paper elevation={0} sx={{ ...softSurfaceSx, p: { xs: 2, sm: 3 }, mb: 3 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            mb: 2.25,
                            gap: 2
                        }}
                    >
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 600,
                                color: "#334155",
                                letterSpacing: "0.01em"
                            }}
                        >
                            Search & Filters
                        </Typography>

                        {hasActiveFilters && (
                            <Button
                                size="small"
                                startIcon={<FilterAltOffRoundedIcon fontSize="small" />}
                                onClick={handleResetFilters}
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    fontSize: "0.8rem",
                                    color: "#4f46e5",
                                    borderRadius: 1.5,
                                    px: 1.25,
                                    "&:hover": {
                                        backgroundColor: "#eef2ff"
                                    }
                                }}
                            >
                                Clear filters
                            </Button>
                        )}
                    </Box>

                    <Box
                        display="grid"
                        gridTemplateColumns={{
                            xs: "1fr",
                            sm: "repeat(2, 1fr)",
                            lg: "1.6fr repeat(3, 1fr) 1.15fr"
                        }}
                        columnGap={2.5}
                        rowGap={2.25}
                        alignItems="center"
                    >
                        <TextField
                            size="small"
                            label="Search"
                            placeholder="Description or issue..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            sx={inputSx}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchRoundedIcon fontSize="small" sx={{ color: "#94a3b8" }} />
                                    </InputAdornment>
                                )
                            }}
                        />

                        <TextField
                            size="small"
                            label="Client ID"
                            placeholder="e.g. 12"
                            type="number"
                            value={clientFilter}
                            onChange={(e) => {
                                setClientFilter(e.target.value);
                                setPage(1);
                            }}
                            sx={inputSx}
                        />

                        <TextField
                            size="small"
                            label="Department ID"
                            placeholder="e.g. 4"
                            type="number"
                            value={departmentFilter}
                            onChange={(e) => {
                                setDepartmentFilter(e.target.value);
                                setPage(1);
                            }}
                            sx={inputSx}
                        />

                        <TextField
                            size="small"
                            label="Facility Manager ID"
                            placeholder="e.g. 8"
                            type="number"
                            value={managerFilter}
                            onChange={(e) => {
                                setManagerFilter(e.target.value);
                                setPage(1);
                            }}
                            sx={inputSx}
                        />

                        <FormControl size="small" fullWidth sx={inputSx}>
                            <InputLabel id="sort-label">Sort By</InputLabel>
                            <Select
                                labelId="sort-label"
                                value={ordering}
                                label="Sort By"
                                onChange={(e) => {
                                    setOrdering(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <MenuItem value="-created_at">Newest First</MenuItem>
                                <MenuItem value="created_at">Oldest First</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Paper>

                {/* Ticket Table */}
                <Paper elevation={0} sx={{ ...softSurfaceSx, overflow: "hidden" }}>
                    <Box
                        sx={{
                            px: 3,
                            py: 2.25,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderBottom: "1px solid #e2e8f0"
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                fontSize: "1.05rem",
                                color: "#0f172a"
                            }}
                        >
                            {tab === "open" ? "Open Tickets" : "Closed Tickets"}
                        </Typography>

                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                            {pagination.count} {pagination.count === 1 ? "ticket" : "tickets"}
                        </Typography>
                    </Box>

                    {loading ? (
                        <Box textAlign="center" py={6} px={2}>
                            <CircularProgress size={32} sx={{ color: "#4f46e5" }} />
                            <Typography variant="body2" sx={{ color: "#64748b", mt: 1.5 }}>
                                Loading tickets...
                            </Typography>
                        </Box>
                    ) : error ? (
                        <Box p={3}>
                            <Alert severity="error" sx={{ borderRadius: 2 }}>
                                {error}
                            </Alert>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table>
                                <TableHead sx={{ backgroundColor: "#f8fafc" }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                            Ticket ID
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                            Department
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                            Status
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                            Description
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                            Created At
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {tickets.map((ticket) => {
                                        const isClosed = ticket.status === "CLOSED";
                                        return (
                                            <TableRow
                                                key={ticket.id}
                                                hover
                                                onClick={() => navigate(`/tickets/${ticket.id}`)}
                                                sx={{
                                                    cursor: "pointer",
                                                    transition: "background-color 0.15s ease",
                                                    "&:hover": {
                                                        backgroundColor: "#f1f5f9"
                                                    },
                                                    "& td": {
                                                        borderBottom: "1px solid #f1f5f9",
                                                        py: 1.75,
                                                        fontSize: "0.875rem",
                                                        color: "#1e293b"
                                                    }
                                                }}
                                            >
                                                <TableCell sx={{ fontWeight: 600, color: "#4f46e5 !important", whiteSpace: "nowrap" }}>
                                                    #{ticket.ticket_number || ticket.id}
                                                </TableCell>
                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    {typeof ticket.department === "object"
                                                        ? ticket.department?.name
                                                        : ticket.department || "-"}
                                                </TableCell>
                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    <Chip
                                                        label={ticket.status}
                                                        size="small"
                                                        sx={{
                                                            fontWeight: 600,
                                                            fontSize: "0.72rem",
                                                            borderRadius: 1.5,
                                                            backgroundColor: isClosed ? "#ecfdf5" : "#fffbeb",
                                                            color: isClosed ? "#047857" : "#b45309",
                                                            border: isClosed
                                                                ? "1px solid #a7f3d0"
                                                                : "1px solid #fde68a"
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        maxWidth: 420,
                                                        whiteSpace: "nowrap",
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        color: "#334155 !important"
                                                    }}
                                                >
                                                    {ticket.description}
                                                </TableCell>
                                                <TableCell sx={{ whiteSpace: "nowrap", color: "#64748b !important" }}>
                                                    {ticket.created_at
                                                        ? new Date(ticket.created_at).toLocaleDateString()
                                                        : "-"}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}

                                    {tickets.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} align="center" sx={{ py: 6, borderBottom: "none" }}>
                                                <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                                                    <ConfirmationNumberOutlinedIcon sx={{ color: "#94a3b8", fontSize: 32 }} />
                                                    <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 500 }}>
                                                        No tickets found.
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    <Divider sx={{ borderColor: "#e2e8f0" }} />

                    {/* Pagination Footer */}
                    <Box
                        sx={{
                            px: 3,
                            py: 1.75,
                            backgroundColor: "#fafbfc",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 2
                        }}
                    >
                        <Box display="flex" gap={1}>
                            <Button
                                variant="outlined"
                                size="small"
                                disabled={!pagination.previous || page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    borderColor: "#cbd5e1",
                                    color: "#334155"
                                }}
                            >
                                Previous
                            </Button>

                            <Button
                                variant="outlined"
                                size="small"
                                disabled={!pagination.next}
                                onClick={() => setPage((p) => p + 1)}
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    borderColor: "#cbd5e1",
                                    color: "#334155"
                                }}
                            >
                                Next
                            </Button>
                        </Box>

                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                            Showing {tickets.length} of {pagination.count} tickets
                        </Typography>
                    </Box>
                </Paper>
            </Box>
        </Box>
    );
}