
import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Autocomplete,
    Chip,
    CircularProgress
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { createTicket, getTickets } from "../services/ticketService";

const API_BASE = "http://127.0.0.1:8000";

async function fetchList(path, token) {
    const response = await fetch(`${API_BASE}${path}`, {
        headers: token
            ? { Authorization: `Bearer ${token}` }
            : {}
    });

    if (!response.ok) {
        throw new Error(`Failed to load ${path}: ${response.status}`);
    }

    const data = await response.json();

    return Array.isArray(data) ? data : data.results || [];
}

// Get department ID whether API returns an ID or nested object
function getDepartmentId(issue) {
    if (!issue) return null;

    return typeof issue.department === "object"
        ? issue.department?.id
        : issue.department;
}

export default function CreateTicket() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const isClient = user?.role === "CLIENT";
    const isInternalUser = !isClient;

    const [clients, setClients] = useState([]);
    const [properties, setProperties] = useState([]);
    const [issueOptions, setIssueOptions] = useState([]);
    const [floorOptions, setFloorOptions] = useState([]);
    const [clientTickets, setClientTickets] = useState([]);

    const [clientId, setClientId] = useState("");
    const [propertyId, setPropertyId] = useState("");
    const [selectedIssues, setSelectedIssues] = useState([]);
    const [selectedFloorIds, setSelectedFloorIds] = useState([]);
    const [description, setDescription] = useState("");

    const [loadingOptions, setLoadingOptions] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // --------------------------------------------------
    // LOAD FORM DATA
    // --------------------------------------------------

    useEffect(() => {
        let active = true;

        async function loadFormData() {
            setLoadingOptions(true);
            setError("");

            const token = localStorage.getItem("access_token");

            try {
                const [
                    loadedClients,
                    loadedProperties,
                    loadedIssues,
                    loadedFloors,
                    loadedTickets
                ] = await Promise.all([
                    fetchList("/api/accounts/clients/", token),
                    fetchList("/api/accounts/properties/", token),
                    fetchList("/api/accounts/issue-types/", token),
                    fetchList("/api/accounts/floors/", token),
                    getTickets().catch(() => [])
                ]);

                if (!active) return;

                // Save all issue types directly from backend
                setIssueOptions(loadedIssues);

                // Save floors
                setFloorOptions(loadedFloors);

                // Save existing tickets for Quick Issues
                const ticketList = Array.isArray(loadedTickets)
                    ? loadedTickets
                    : loadedTickets?.results || [];

                setClientTickets(ticketList);

                // Resolve available clients
                let resolvedClients = loadedClients;

                if (
                    resolvedClients.length === 0 &&
                    Array.isArray(user?.accessible_clients)
                ) {
                    resolvedClients = user.accessible_clients.map((c) =>
                        typeof c === "object"
                            ? c
                            : { id: c, name: `Client #${c}` }
                    );
                }

                if (
                    resolvedClients.length === 0 &&
                    user?.client
                ) {
                    const c = user.client;

                    resolvedClients = [
                        typeof c === "object"
                            ? c
                            : { id: c, name: `Client #${c}` }
                    ];
                }

                setClients(resolvedClients);

                // Resolve available properties
                let resolvedProperties = loadedProperties;

                if (
                    resolvedProperties.length === 0 &&
                    Array.isArray(user?.managed_properties)
                ) {
                    resolvedProperties = user.managed_properties.map((p) =>
                        typeof p === "object"
                            ? p
                            : { id: p, name: `Property #${p}` }
                    );
                }

                setProperties(resolvedProperties);

                // Set initial client
                if (isClient) {
                    const defaultClientId =
                        typeof user?.client === "object"
                            ? user?.client?.id
                            : user?.client;

                    if (defaultClientId) {
                        setClientId(String(defaultClientId));
                    } else if (resolvedClients[0]?.id != null) {
                        setClientId(String(resolvedClients[0].id));
                    }
                } else if (resolvedClients.length === 1) {
                    setClientId(String(resolvedClients[0].id));
                }

                if (loadedIssues.length === 0) {
                    setError("No issue types are configured. Please contact the administrator.");
                }

            } catch (err) {
                console.error("Form loading error:", err);

                if (active) {
                    setError(
                        `Unable to load form options: ${err.message}`
                    );
                }
            } finally {
                if (active) {
                    setLoadingOptions(false);
                }
            }
        }

        loadFormData();

        return () => {
            active = false;
        };
    }, [user, isClient]);

    // --------------------------------------------------
    // FILTER PROPERTIES BY CLIENT
    // --------------------------------------------------

    const filteredProperties = useMemo(() => {
        if (!clientId) return properties;

        const numClientId = Number(clientId);

        return properties.filter((property) => {
            const propertyClient =
                typeof property.client === "object"
                    ? property.client?.id
                    : property.client_id ?? property.client;

            return Number(propertyClient) === numClientId;
        });
    }, [properties, clientId]);

    // Automatically select property if only one exists
    useEffect(() => {
        if (filteredProperties.length === 1) {
            setPropertyId(String(filteredProperties[0].id));
        } else if (
            propertyId &&
            !filteredProperties.some(
                (p) => String(p.id) === String(propertyId)
            )
        ) {
            setPropertyId("");
        }
    }, [filteredProperties, propertyId]);

    // --------------------------------------------------
    // FILTER FLOORS BY PROPERTY
    // --------------------------------------------------

    const availableFloors = useMemo(() => {
        if (!propertyId) return [];

        return floorOptions.filter((floor) => {
            const floorProperty =
                typeof floor.property === "object"
                    ? floor.property?.id
                    : floor.property_id ?? floor.property;

            return (
                floorProperty == null ||
                Number(floorProperty) === Number(propertyId)
            );
        });
    }, [floorOptions, propertyId]);

    const hasMultipleFloors = availableFloors.length > 1;

    // Automatically select floor if only one exists
    useEffect(() => {
        if (!propertyId) {
            setSelectedFloorIds([]);
            return;
        }

        if (availableFloors.length === 1) {
            setSelectedFloorIds([availableFloors[0].id]);
        } else {
            setSelectedFloorIds((previous) =>
                previous.filter((id) =>
                    availableFloors.some((f) => f.id === id)
                )
            );
        }
    }, [propertyId, availableFloors]);

    // --------------------------------------------------
    // QUICK ISSUES FROM CLIENT HISTORY
    // --------------------------------------------------

    const quickIssues = useMemo(() => {
        if (!clientId) return [];

        const counts = new Map();

        clientTickets.forEach((ticket) => {
            const ticketClient =
                typeof ticket.client === "object"
                    ? ticket.client?.id
                    : ticket.client_id ?? ticket.client;

            if (Number(ticketClient) !== Number(clientId)) return;

            (ticket.issues || []).forEach((issue) => {
                if (!issue || issue.id == null) return;

                const existing = counts.get(issue.id) || {
                    issue,
                    count: 0
                };

                existing.count += 1;
                counts.set(issue.id, existing);
            });
        });

        return Array.from(counts.values())
            .sort((a, b) => b.count - a.count)
            .slice(0, 6)
            .map((entry) => entry.issue)
            .filter((issue) =>
                issueOptions.some((option) => option.id === issue.id)
            );
    }, [clientTickets, clientId, issueOptions]);

    const toggleQuickIssue = (issue) => {
        setSelectedIssues((previous) => {
            const exists = previous.some(
                (item) => item.id === issue.id
            );

            if (exists) {
                return previous.filter(
                    (item) => item.id !== issue.id
                );
            }

            const selectedDepartment =
                getDepartmentId(previous[0]);

            const newDepartment =
                getDepartmentId(issue);

            if (
                previous.length > 0 &&
                selectedDepartment !== newDepartment
            ) {
                setError(
                    "You can only select issues from one department per ticket."
                );
                return previous;
            }

            setError("");
            return [...previous, issue];
        });
    };

    // --------------------------------------------------
    // SUBMIT TICKET
    // --------------------------------------------------

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!clientId || !propertyId || selectedIssues.length === 0) {
            setError(
                "Please select a client, property, and at least one issue."
            );
            return;
        }

        if (
            availableFloors.length > 0 &&
            selectedFloorIds.length === 0
        ) {
            setError("Please select at least one floor.");
            return;
        }

        if (isInternalUser && !description.trim()) {
            setError("Description is required.");
            return;
        }

        const departments = new Set(
            selectedIssues.map(getDepartmentId)
        );

        if (departments.size !== 1 || departments.has(null)) {
            setError(
                "Please select issues belonging to one valid department."
            );
            return;
        }

        setSubmitting(true);

        try {
            const payload = {
                client: Number(clientId),
                property: Number(propertyId),
                issues: selectedIssues.map((issue) => issue.id),
                floors: selectedFloorIds.map(Number),
                description: description.trim()
            };

            await createTicket(payload);

            alert("Ticket created successfully!");
            navigate("/");

        } catch (err) {
            console.error("Ticket creation error:", err);

            const responseData = err.response?.data;

            if (responseData) {
                setError(
                    typeof responseData === "string"
                        ? responseData
                        : JSON.stringify(responseData, null, 2)
                );
            } else {
                setError(
                    "Unable to connect to the server. Check whether Django is running."
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    const showClientDropdown =
        isInternalUser && clients.length > 1;

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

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

                    {loadingOptions ? (
                        <Box py={5} textAlign="center">
                            <CircularProgress />
                            <Typography mt={2}>
                                Loading form options...
                            </Typography>
                        </Box>
                    ) : (
                        <form onSubmit={handleSubmit}>

                            {/* CLIENT */}

                            {showClientDropdown && (
                                <FormControl
                                    fullWidth
                                    margin="normal"
                                    required
                                >
                                    <InputLabel id="client-select-label">
                                        Client
                                    </InputLabel>

                                    <Select
                                        labelId="client-select-label"
                                        value={clientId}
                                        label="Client"
                                        onChange={(event) => {
                                            setClientId(event.target.value);
                                            setPropertyId("");
                                            setSelectedIssues([]);
                                            setSelectedFloorIds([]);
                                        }}
                                    >
                                        {clients.map((client) => (
                                            <MenuItem
                                                key={client.id}
                                                value={String(client.id)}
                                            >
                                                {client.name || `Client #${client.id}`}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            )}

                            {/* PROPERTY */}

                            <FormControl
                                fullWidth
                                margin="normal"
                                required
                            >
                                <InputLabel id="property-select-label">
                                    Property
                                </InputLabel>

                                <Select
                                    labelId="property-select-label"
                                    value={propertyId}
                                    label="Property"
                                    onChange={(event) => {
                                        setPropertyId(event.target.value);
                                        setSelectedFloorIds([]);
                                    }}
                                >
                                    {filteredProperties.map((property) => (
                                        <MenuItem
                                            key={property.id}
                                            value={String(property.id)}
                                        >
                                            {property.name || `Property #${property.id}`}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {/* QUICK ISSUES */}

                            {quickIssues.length > 0 && (
                                <Box mt={2} mb={1}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mb={1}
                                    >
                                        Quick Issues (from client ticket history)
                                    </Typography>

                                    <Box display="flex" gap={1} flexWrap="wrap">
                                        {quickIssues.map((issue) => {
                                            const isSelected =
                                                selectedIssues.some(
                                                    (item) => item.id === issue.id
                                                );

                                            return (
                                                <Chip
                                                    key={issue.id}
                                                    label={issue.name}
                                                    clickable
                                                    color={
                                                        isSelected
                                                            ? "primary"
                                                            : "default"
                                                    }
                                                    variant={
                                                        isSelected
                                                            ? "filled"
                                                            : "outlined"
                                                    }
                                                    onClick={() =>
                                                        toggleQuickIssue(issue)
                                                    }
                                                />
                                            );
                                        })}
                                    </Box>
                                </Box>
                            )}

                            {/* ISSUE TYPES */}

                            <Autocomplete
                                multiple
                                options={issueOptions}
                                value={selectedIssues}
                                filterSelectedOptions
                                isOptionEqualToValue={(option, value) =>
                                    option.id === value.id
                                }
                                getOptionLabel={(option) =>
                                    option?.name || `Issue #${option?.id}`
                                }
                                getOptionDisabled={(option) => {
                                    const optionDepartment =
                                        getDepartmentId(option);

                                    const selectedDepartment =
                                        getDepartmentId(selectedIssues[0]);

                                    return (
                                        optionDepartment == null ||
                                        (
                                            selectedIssues.length > 0 &&
                                            optionDepartment !== selectedDepartment
                                        )
                                    );
                                }}
                                onChange={(_, newValue) => {
                                    setSelectedIssues(newValue);
                                    setError("");
                                }}
                                noOptionsText={
                                    issueOptions.length === 0
                                        ? "No issue types available"
                                        : "No matching issues"
                                }
                                renderTags={(value, getTagProps) =>
                                    value.map((option, index) => (
                                        <Chip
                                            label={option.name}
                                            {...getTagProps({ index })}
                                            key={option.id}
                                        />
                                    ))
                                }
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Issue(s)"
                                        placeholder="Search and select issues"
                                        margin="normal"
                                        required={selectedIssues.length === 0}
                                        helperText={
                                            selectedIssues.length > 0
                                                ? `Department: ${selectedIssues[0].department_name || "Selected department"}`
                                                : "Select one or more issues from the same department"
                                        }
                                    />
                                )}
                            />

                            {/* FLOORS */}

                            {hasMultipleFloors && (
                                <FormControl
                                    fullWidth
                                    margin="normal"
                                    required
                                >
                                    <InputLabel id="floors-select-label">
                                        Floor(s)
                                    </InputLabel>

                                    <Select
                                        labelId="floors-select-label"
                                        multiple
                                        value={selectedFloorIds}
                                        label="Floor(s)"
                                        onChange={(event) => {
                                            const value = event.target.value;

                                            setSelectedFloorIds(
                                                typeof value === "string"
                                                    ? value.split(",").map(Number)
                                                    : value
                                            );
                                        }}
                                        renderValue={(selected) => (
                                            <Box
                                                display="flex"
                                                gap={0.5}
                                                flexWrap="wrap"
                                            >
                                                {selected.map((floorId) => {
                                                    const floor =
                                                        availableFloors.find(
                                                            (f) => f.id === floorId
                                                        );

                                                    return (
                                                        <Chip
                                                            key={floorId}
                                                            size="small"
                                                            label={
                                                                floor?.name ||
                                                                `Floor #${floorId}`
                                                            }
                                                        />
                                                    );
                                                })}
                                            </Box>
                                        )}
                                    >
                                        {availableFloors.map((floor) => (
                                            <MenuItem
                                                key={floor.id}
                                                value={floor.id}
                                            >
                                                {floor.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            )}

                            {/* DESCRIPTION */}

                            <TextField
                                fullWidth
                                label="Description"
                                multiline
                                rows={4}
                                margin="normal"
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                required={isInternalUser}
                                helperText={
                                    isClient
                                        ? "Optional for clients"
                                        : "Required for internal users"
                                }
                            />

                            {/* ERROR */}

                            {error && (
                                <Alert
                                    severity="error"
                                    sx={{
                                        mt: 2,
                                        whiteSpace: "pre-wrap"
                                    }}
                                >
                                    {error}
                                </Alert>
                            )}

                            {/* BUTTONS */}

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
                                    disabled={
                                        submitting ||
                                        issueOptions.length === 0
                                    }
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Ticket"}
                                </Button>
                            </Box>

                        </form>
                    )}
                </Paper>
            </Box>
        </Box>
    );
}
