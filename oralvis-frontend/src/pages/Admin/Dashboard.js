import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../../api/axios";
import { resolveAssetUrl } from "../../api/config";
import PageHeader from "../../components/PageHeader";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import "./Dashboard.css";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

const statusColor = (status) =>
  ({ uploaded: "info", annotated: "warning", reported: "success" }[status] || "default");

const priorityColor = (priority) =>
  ({ high: "error", normal: "default", low: "info" }[priority] || "default");

const localDateValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const Dashboard = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [updatingPriority, setUpdatingPriority] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    API.get("/admin/submissions")
      .then(({ data }) => {
        if (active) setSubmissions(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "We couldn’t load submissions. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const metrics = [
    { label: "All cases", value: submissions.length, color: "primary.main" },
    {
      label: "Awaiting review",
      value: submissions.filter((item) => item.status === "uploaded").length,
      color: "info.main",
    },
    {
      label: "In review",
      value: submissions.filter((item) => item.status === "annotated").length,
      color: "warning.main",
    },
    {
      label: "Reports ready",
      value: submissions.filter((item) => item.status === "reported").length,
      color: "success.main",
    },
  ];

  const filteredSubmissions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return submissions
      .filter((submission) => {
        if (statusFilter !== "all" && submission.status !== statusFilter) return false;
        if (
          priorityFilter !== "all" &&
          (submission.priority || "normal") !== priorityFilter
        ) {
          return false;
        }
        const submittedDate = localDateValue(submission.createdAt);
        if (fromDate && (!submittedDate || submittedDate < fromDate)) return false;
        if (toDate && (!submittedDate || submittedDate > toDate)) return false;
        if (!query) return true;

        return [
          submission.patient?.name,
          submission.patient?.email,
          submission.name,
          submission.email,
          submission._id,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      })
      .sort((left, right) => {
        const leftDate = new Date(left.createdAt || 0).getTime();
        const rightDate = new Date(right.createdAt || 0).getTime();
        return sortOrder === "oldest" ? leftDate - rightDate : rightDate - leftDate;
      });
  }, [submissions, search, statusFilter, priorityFilter, fromDate, toDate, sortOrder]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setFromDate("");
    setToDate("");
    setSortOrder("newest");
  };

  const updatePriority = async (submissionId, priority) => {
    setUpdatingPriority(submissionId);
    try {
      const { data } = await API.patch(`/admin/submission/${submissionId}/priority`, {
        priority,
      });
      setSubmissions((current) =>
        current.map((submission) =>
          submission._id === submissionId
            ? { ...submission, priority: data.priority }
            : submission
        )
      );
      toast.success("Case priority updated.");
    } catch (requestError) {
      toast.error(
        requestError.response?.status === 404
          ? "The connected API does not support priority updates yet. Deploy the updated OralVis backend to enable this feature."
          : requestError.response?.data?.message ||
          "Could not update case priority. Please try again."
      );
    } finally {
      setUpdatingPriority("");
    }
  };

  const hasFilters =
    Boolean(search) ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    Boolean(fromDate) ||
    Boolean(toDate);

  return (
    <Container maxWidth="lg" sx={{ flex: 1, py: { xs: 2.5, md: 4 } }}>
      <PageHeader
        eyebrow="Reviewer workspace"
        title="Submission dashboard"
        description="Review patient images, add annotations, and prepare screening reports."
        icon={<DashboardOutlinedIcon />}
      />

      {!loading && !error && (
        <Grid container spacing={1.25} sx={{ mb: 2 }}>
          {metrics.map((metric) => (
            <Grid size={{ xs: 6, md: 3 }} key={metric.label}>
              <Card
                className="ui-card ui-card--hoverable ui-card--enter"
                sx={{ height: "100%", borderTop: 3, borderTopColor: metric.color }}
              >
                <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                    {metric.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {metric.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => setReloadKey((key) => key + 1)}>
              Retry
            </Button>
          }
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      )}

      {!loading && !error && submissions.length > 0 && (
        <Card className="ui-card case-filters">
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, "&:last-child": { pb: { xs: 1.5, sm: 2 } } }}>
            <Grid container spacing={1.25} alignItems="center">
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search cases"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 1.8 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <MenuItem value="all">All statuses</MenuItem>
                  <MenuItem value="uploaded">Awaiting review</MenuItem>
                  <MenuItem value="annotated">In review</MenuItem>
                  <MenuItem value="reported">Report ready</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 1.8 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Priority"
                  value={priorityFilter}
                  onChange={(event) => setPriorityFilter(event.target.value)}
                >
                  <MenuItem value="all">All priorities</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 1.8 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="From"
                  value={fromDate}
                  onChange={(event) => setFromDate(event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 1.8 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="To"
                  value={toDate}
                  onChange={(event) => setToDate(event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 1.8 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Sort by"
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                >
                  <MenuItem value="newest">Newest first</MenuItem>
                  <MenuItem value="oldest">Oldest first</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, md: 12 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  role="status"
                  aria-live="polite"
                >
                  Showing {filteredSubmissions.length} of {submissions.length} cases
                  {hasFilters && (
                    <>
                      {" · "}
                      <Button size="small" onClick={clearFilters} sx={{ minHeight: 28, px: 0.75 }}>
                        Clear filters
                      </Button>
                    </>
                  )}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Box role="status" sx={{ display: "grid", placeItems: "center", py: 5 }}>
          <CircularProgress />
        </Box>
      ) : error ? null : submissions.length === 0 ? (
        <Card className="ui-card ui-card--enter">
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box className="dashboard-empty-icon">
                <ImageOutlinedIcon />
              </Box>
              <Box>
                <Typography variant="h6">No cases in the queue</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                  Patient submissions will appear here when they are received.
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      ) : filteredSubmissions.length === 0 ? (
        <Card className="ui-card ui-card--enter" sx={{ mt: 1.5 }}>
          <CardContent sx={{ p: 3, textAlign: "center" }}>
            <Typography variant="h6">No cases match those filters</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
              Try a different search term or clear the selected filters.
            </Typography>
            <Button variant="outlined" onClick={clearFilters} disabled={!hasFilters}>
              Clear filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.25} sx={{ mt: 1.5 }}>
          {filteredSubmissions.map((submission) => {
            const previewUrl =
              submission.frontImageUrl ||
              submission.upperImageUrl ||
              submission.lowerImageUrl;
            const priority = submission.priority || "normal";

            return (
              <Card
                className="ui-card ui-card--hoverable ui-card--enter"
                key={submission._id}
              >
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Grid container spacing={1.5} alignItems="center">
                    <Grid size={{ xs: 12, sm: 3, md: 2.25 }}>
                      <Box className="case-card__image">
                        {previewUrl ? (
                          <Box
                            component="img"
                            src={resolveAssetUrl(previewUrl)}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          <ImageOutlinedIcon />
                        )}
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 6.5 }}>
                      <Stack
                        direction="row"
                        alignItems="center"
                        useFlexGap
                        flexWrap="wrap"
                        spacing={0.75}
                        sx={{ mb: 0.5 }}
                      >
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {submission.patient?.name || submission.name || "Name unavailable"}
                        </Typography>
                        <Chip
                          label={submission.status || "unknown"}
                          color={statusColor(submission.status)}
                          size="small"
                          sx={{ textTransform: "capitalize" }}
                        />
                        <Chip
                          label={`${priority} priority`}
                          color={priorityColor(priority)}
                          size="small"
                          variant={priority === "normal" ? "outlined" : "filled"}
                          sx={{ textTransform: "capitalize" }}
                        />
                      </Stack>
                      <Typography variant="body2" color="text.secondary">
                        {submission.patient?.email || submission.email || "Email unavailable"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                        Submitted{" "}
                        {submission.createdAt
                          ? new Date(submission.createdAt).toLocaleDateString()
                          : "date unavailable"}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4, md: 1.75 }}>
                      <TextField
                        fullWidth
                        select
                        size="small"
                        label="Set priority"
                        value={priority}
                        disabled={updatingPriority === submission._id}
                        onChange={(event) =>
                          updatePriority(submission._id, event.target.value)
                        }
                      >
                        <MenuItem value="high">High</MenuItem>
                        <MenuItem value="normal">Normal</MenuItem>
                        <MenuItem value="low">Low</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 8, md: 1.5 }}>
                      <Button
                        component={Link}
                        to={`/admin/review/${submission._id}`}
                        variant="contained"
                        fullWidth
                      >
                        Review
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Container>
  );
};

export default Dashboard;
