
import { useEffect, useState } from "react";
import {
    Box,
    Paper,
    Typography,
    Button,
    TextField,
    Chip,
    CircularProgress,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    RadioGroup,
    FormControlLabel,
    Radio
} from "@mui/material";

import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

import {
    getTicket,
    addComment,
    assignWorker,
    changeDepartment,
    resolveTicket,
    submitAssessment,
    getDepartments,
    getDepartmentUsers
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

    const [workers, setWorkers] = useState([]);
    const [workerId, setWorkerId] = useState("");

    // Keep current department and destination department separate
    const [currentDepartmentId, setCurrentDepartmentId] = useState("");
    const [selectedDepartmentId, setSelectedDepartmentId] = useState("");

    const [departments, setDepartments] = useState([]);
    const [forwardingNote, setForwardingNote] = useState("");

    const [assessment, setAssessment] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const formatApiError = (err, fallback) => {
        const data = err?.response?.data;

        if (!data) return fallback;
        if (typeof data === "string") return data;
        if (data.detail) return data.detail;

        return JSON.stringify(data, null, 2);
    };

    // --------------------------------------------------
    // FETCH TICKET AND ROLE-SPECIFIC DATA
    // --------------------------------------------------

    const fetchTicket = async () => {
        try {
            const response = await getTicket(id);

            setTicket(response);

            const currentDeptId =
                typeof response?.department === "object"
                    ? response?.department?.id
                    : response?.department;

            setCurrentDepartmentId(
                currentDeptId ? String(currentDeptId) : ""
            );

            // Reset destination when ticket is refreshed
            setSelectedDepartmentId("");

            // Only Department POCs need worker and department lists
            if (user?.role === "DEPARTMENT_POC") {
                if (currentDeptId) {
                    try {
                        const deptUsers =
                            await getDepartmentUsers(currentDeptId);

                        const list = Array.isArray(deptUsers)
                            ? deptUsers
                            : deptUsers?.results || [];

                        console.log("Department ID:", currentDeptId);
                        console.log("Workers returned:", list);

                        setWorkers(
                            list.filter(
                                (u) => u.role === "WORKER"
                            )
                        );
                    } catch (err) {
                        console.error(
                            "Worker loading failed:",
                            err.response?.data || err
                        );

                        setWorkers([]);

                        setError(
                            err.response?.data?.detail ||
                            "Unable to load workers. Please check the worker API."
                        );
                    }
                } else {
                    setWorkers([]);
                }

                try {
                    const depts = await getDepartments();

                    setDepartments(
                        Array.isArray(depts)
                            ? depts
                            : depts?.results || []
                    );
                } catch (err) {
                    console.error(
                        "Department loading failed:",
                        err
                    );

                    setDepartments([]);
                }
            } else {
                setWorkers([]);
                setDepartments([]);
            }

        } catch (err) {
            console.error("Ticket loading failed:", err);

            setError(
                formatApiError(err, "Unable to load ticket.")
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        setError("");
        fetchTicket();
    }, [id, user?.role]);

    // --------------------------------------------------
    // ADD COMMENT
    // --------------------------------------------------

    const handleComment = async () => {
        if (!comment.trim()) return;

        try {
            setError("");
            setActionLoading(true);

            await addComment(id, comment);

            setComment("");
            await fetchTicket();

        } catch (err) {
            setError(
                formatApiError(err, "Unable to add comment.")
            );
        } finally {
            setActionLoading(false);
        }
    };

    // --------------------------------------------------
    // CLIENT RESOLUTION
    // --------------------------------------------------

    const handleResolve = async () => {
        try {
            setError("");
            setActionLoading(true);

            await resolveTicket(id);
            await fetchTicket();

        } catch (err) {
            setError(
                formatApiError(err, "Unable to resolve ticket.")
            );
        } finally {
            setActionLoading(false);
        }
    };

    // --------------------------------------------------
    // POC: ASSIGN WORKER
    // --------------------------------------------------

    const handleAssignWorker = async () => {
        if (!workerId) return;

        try {
            setError("");
            setActionLoading(true);

            await assignWorker(id, workerId);

            setWorkerId("");
            await fetchTicket();

        } catch (err) {
            setError(
                formatApiError(err, "Unable to assign worker.")
            );
        } finally {
            setActionLoading(false);
        }
    };

    // --------------------------------------------------
    // POC: CHANGE DEPARTMENT
    // --------------------------------------------------

    const handleChangeDepartment = async () => {
        if (!selectedDepartmentId || !forwardingNote.trim()) {
            setError("Please select a department and enter a forwarding note.");
            return;
        }

        try {
            setError("");
            setActionLoading(true);

            await changeDepartment(id, {
                department_id: Number(selectedDepartmentId),
                forwarding_note: forwardingNote.trim()
            });

            setForwardingNote("");
            setSelectedDepartmentId("");

            await fetchTicket();

        } catch (err) {
            setError(
                formatApiError(err, "Unable to change department.")
            );
        } finally {
            setActionLoading(false);
        }
    };

    // --------------------------------------------------
    // WORKER: SUBMIT ASSESSMENT
    // --------------------------------------------------

    const handleSubmitAssessment = async () => {
        if (!assessment) {
            setError("Please select an assessment.");
            return;
        }

        try {
            setError("");
            setActionLoading(true);

            const response = await submitAssessment(id, assessment);

            setAssessment("");
            await fetchTicket();

            console.log("Assessment submitted:", response.data);

        } catch (err) {
            setError(
                formatApiError(err, "Unable to submit assessment.")
            );
        } finally {
            setActionLoading(false);
        }
    };

    // --------------------------------------------------
    // LOADING
    // --------------------------------------------------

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
                <Alert severity="error" sx={{ whiteSpace: "pre-wrap" }}>
                    {error || "Ticket not found."}
                </Alert>

                <Button
                    sx={{ mt: 2 }}
                    onClick={() => navigate("/")}
                >
                    Back to Dashboard
                </Button>
            </Box>
        );
    }

    // --------------------------------------------------
    // ROLE PERMISSIONS
    // --------------------------------------------------

    const isClient = user?.role === "CLIENT";
    const isFacilityManager =
        user?.role === "FACILITY_MANAGER";
    const isPOC = user?.role === "DEPARTMENT_POC";
    const isWorker = user?.role === "WORKER";

    const canAssign =
        isPOC &&
        ticket.status === "PENDING_ASSIGNMENT";

    const assignedWorkerId =
        typeof ticket?.assigned_worker === "object"
            ? ticket?.assigned_worker?.id
            : ticket?.assigned_worker;

    const canAssess =
        isWorker &&
        ticket.status === "PENDING_ASSESSMENT";

    const canResolve =
        isClient &&
        ticket.status !== "CLOSED";

    const assignedWorkerName =
        typeof ticket.assigned_worker === "object"
            ? ticket.assigned_worker?.username
            : ticket.assigned_worker
                ? "Assigned"
                : "-";

    const departmentName =
        typeof ticket.department === "object"
            ? ticket.department?.name
            : departments.find(
                (d) => String(d.id) === String(currentDepartmentId)
            )?.name || ticket.department || "-";

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f6fa" }}>
            <Navbar />

            <Box sx={{ maxWidth: 1000, mx: "auto", p: 3 }}>

                <Button onClick={() => navigate("/")}>
                    ← Back to Dashboard
                </Button>

                {/* TICKET INFORMATION */}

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
                            color={
                                ticket.status === "CLOSED"
                                    ? "success"
                                    : "warning"
                            }
                        />
                    </Box>

                    <Typography variant="h6" mb={2}>
                        Ticket Information
                    </Typography>

                    <Typography mb={1}>
                        <b>Description:</b> {ticket.description || "-"}
                    </Typography>

                    <Typography mb={1}>
                        <b>Department:</b> {departmentName}
                    </Typography>

                    <Typography mb={1}>
                        <b>Created At:</b>{" "}
                        {ticket.created_at
                            ? new Date(ticket.created_at).toLocaleString()
                            : "-"}
                    </Typography>

                    <Typography mb={3}>
                        <b>Assigned Worker:</b> {assignedWorkerName}
                    </Typography>

                    {error && (
                        <Alert
                            severity="error"
                            sx={{ mb: 2, whiteSpace: "pre-wrap" }}
                        >
                            {error}
                        </Alert>
                    )}

                    <Box display="flex" gap={2} flexWrap="wrap">

                        {/* CLIENT RESOLUTION */}

                        {canResolve && (
                            <Button
                                variant="contained"
                                color="success"
                                disabled={actionLoading}
                                onClick={handleResolve}
                            >
                                Mark as Resolved
                            </Button>
                        )}

                        {/* FACILITY MANAGER VIEW */}

                        {isFacilityManager && (
                            <Chip
                                label="Facility Manager View"
                                color="info"
                                variant="outlined"
                            />
                        )}

                    </Box>
                </Paper>

                {/* POC: ASSIGN WORKER */}

                {canAssign && (
                    <Paper sx={{ p: 3, mt: 3 }}>

                        <Typography variant="h6">
                            Action Required - Assign Worker
                        </Typography>

                        <FormControl fullWidth sx={{ mt: 2 }}>
                            <InputLabel>Select Worker</InputLabel>

                            <Select
                                value={workerId}
                                label="Select Worker"
                                onChange={(e) =>
                                    setWorkerId(e.target.value)
                                }
                            >
                                {workers.map((worker) => (
                                    <MenuItem
                                        key={worker.id}
                                        value={worker.id}
                                    >
                                        {worker.username}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {workers.length === 0 && (
                            <Typography
                                color="text.secondary"
                                sx={{ mt: 1 }}
                            >
                                No workers available in this department.
                            </Typography>
                        )}

                        <Button
                            sx={{ mt: 2 }}
                            variant="contained"
                            disabled={!workerId || actionLoading}
                            onClick={handleAssignWorker}
                        >
                            Assign Worker
                        </Button>

                    </Paper>
                )}

                {/* POC: CHANGE DEPARTMENT */}

                {canAssign && (
                    <Paper sx={{ p: 3, mt: 3 }}>

                        <Typography variant="h6">
                            Change Department
                        </Typography>

                        <FormControl fullWidth sx={{ mt: 2 }}>
                            <InputLabel>Department</InputLabel>

                            <Select
                                value={selectedDepartmentId}
                                label="Department"
                                onChange={(e) =>
                                    setSelectedDepartmentId(e.target.value)
                                }
                            >
                                {departments
                                    .filter(
                                        (d) =>
                                            String(d.id) !==
                                            String(currentDepartmentId)
                                    )
                                    .map((d) => (
                                        <MenuItem
                                            key={d.id}
                                            value={String(d.id)}
                                        >
                                            {d.name}
                                        </MenuItem>
                                    ))}
                            </Select>
                        </FormControl>

                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            sx={{ mt: 2 }}
                            label="Forwarding Note"
                            value={forwardingNote}
                            onChange={(e) =>
                                setForwardingNote(e.target.value)
                            }
                        />

                        <Button
                            sx={{ mt: 2 }}
                            variant="contained"
                            disabled={
                                !selectedDepartmentId ||
                                !forwardingNote.trim() ||
                                actionLoading
                            }
                            onClick={handleChangeDepartment}
                        >
                            Change Department
                        </Button>

                    </Paper>
                )}

                {/* WORKER: ASSESSMENT AND RESOLUTION */}

                {canAssess && (
                    <Paper sx={{ p: 3, mt: 3 }}>

                        <Typography variant="h6">
                            Worker Action Required
                        </Typography>

                        <Typography
                            color="text.secondary"
                            sx={{ mt: 1, mb: 2 }}
                        >
                            Assess the issue and submit the appropriate
                            resolution status.
                        </Typography>

                        <RadioGroup
                            value={assessment}
                            onChange={(e) =>
                                setAssessment(e.target.value)
                            }
                        >
                            <FormControlLabel
                                value="FULLY_RESOLVED"
                                control={<Radio />}
                                label="Mark Fully Resolved - Close Ticket"
                            />

                            <FormControlLabel
                                value="PARTIALLY_RESOLVED"
                                control={<Radio />}
                                label="Mark Partially Resolved"
                            />

                            <FormControlLabel
                                value="SUGGEST_CHANGE"
                                control={<Radio />}
                                label="Suggest Department/Worker Change"
                            />
                        </RadioGroup>

                        <Button
                            variant="contained"
                            color="success"
                            sx={{ mt: 2 }}
                            disabled={!assessment || actionLoading}
                            onClick={handleSubmitAssessment}
                        >
                            Submit Assessment
                        </Button>

                    </Paper>
                )}

                {/* ACTIVITY HISTORY */}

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
                                    ? new Date(
                                        activity.created_at
                                    ).toLocaleString()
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

                {/* ADD COMMENT */}

                <Paper sx={{ p: 4, mt: 3 }}>

                    <Typography variant="h6" mb={2}>
                        Add Comment
                    </Typography>

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        value={comment}
                        onChange={(e) =>
                            setComment(e.target.value)
                        }
                        placeholder="Write your comment..."
                    />

                    <Button
                        variant="contained"
                        sx={{ mt: 2 }}
                        disabled={!comment.trim() || actionLoading}
                        onClick={handleComment}
                    >
                        Submit Comment
                    </Button>

                </Paper>

            </Box>
        </Box>
    );
}
