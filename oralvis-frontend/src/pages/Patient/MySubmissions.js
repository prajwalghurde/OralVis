import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import { resolveAssetUrl } from "../../api/config";
import FolderCopyOutlinedIcon from "@mui/icons-material/FolderCopyOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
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
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import PageHeader from "../../components/PageHeader";

const imageSections = [
  { label: "Upper teeth", key: "upperImageUrl" },
  { label: "Front teeth", key: "frontImageUrl" },
  { label: "Lower teeth", key: "lowerImageUrl" },
];

const statusColor = (status) =>
  ({ uploaded: "info", annotated: "warning", reported: "success" }[status] || "default");

const statusProgress = (status) =>
  ({ uploaded: 35, annotated: 70, reported: 100 }[status] || 0);

const statusDescription = (status) =>
  ({
    uploaded: "Submitted — awaiting review",
    annotated: "Under review",
    reported: "Report ready",
  }[status] || "Status unavailable");

const MySubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    API.get("/submission/my")
      .then(({ data }) => {
        if (active) setSubmissions(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "We couldn’t load your submissions. Please try again."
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

  return (
    <Container maxWidth="lg" sx={{ flex: 1, py: { xs: 2.5, md: 4 } }}>
      <PageHeader
        eyebrow="Patient workspace"
        title="My submissions"
        icon={<FolderCopyOutlinedIcon />}
        description="See the images you’ve shared and check whether a report is ready."
        actions={
          <Button component={Link} to="/upload" variant="contained">
            New submission
          </Button>
        }
      />

      {loading && (
        <Box role="status" sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => setReloadKey((key) => key + 1)}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && submissions.length === 0 && (
        <Card
          className="ui-card ui-card--enter"
          sx={{
            overflow: "hidden",
            background:
              "radial-gradient(circle at 85% 20%, rgba(8,126,139,0.09), transparent 33%), linear-gradient(115deg,#fff,#f1f8f7)",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Grid container spacing={2.5} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography
                  variant="overline"
                  color="primary"
                  sx={{ fontWeight: 700, letterSpacing: "0.08em" }}
                >
                  YOUR PATIENT WORKSPACE
                </Typography>
                <Typography variant="h5" sx={{ mt: 0.5 }}>
                  Your first case starts here.
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.75, mb: 2, lineHeight: 1.65 }}>
                  Add three dental image views to create a case. You can return here
                  to follow its review and open the report.
                </Typography>
                <Button
                  component={Link}
                  to="/upload"
                  variant="contained"
                  endIcon={<ArrowForwardRoundedIcon />}
                >
                  Start a submission
                </Button>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Grid container spacing={1}>
                  {imageSections.map(({ label }) => (
                    <Grid size={4} key={label}>
                      <Box
                        sx={{
                          display: "grid",
                          minHeight: { xs: 90, sm: 118 },
                          placeItems: "center",
                          gap: 0.5,
                          border: "1px dashed #b9d8d7",
                          borderRadius: 2.5,
                          bgcolor: "rgba(255,255,255,0.78)",
                          color: "primary.main",
                          textAlign: "center",
                        }}
                      >
                        <AddPhotoAlternateOutlinedIcon />
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {label.replace(" teeth", "")}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {!loading && !error && submissions.length > 0 && (
        <Stack className="submission-list" spacing={1.25}>
          {submissions.map((submission) => (
            <Card
              className="ui-card ui-card--hoverable ui-card--enter"
              key={submission._id}
            >
              <CardContent sx={{ p: { xs: 1.75, sm: 2.5 } }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1}
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Typography variant="h6">
                      {submission.name || "Oral health submission"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Submitted{" "}
                      {submission.createdAt
                        ? new Date(submission.createdAt).toLocaleDateString()
                        : "date unavailable"}
                    </Typography>
                  </Box>
                  <Chip
                    label={submission.status || "unknown"}
                    color={statusColor(submission.status)}
                    size="small"
                    sx={{ textTransform: "capitalize" }}
                  />
                </Stack>

                <Grid container spacing={1.25}>
                  {imageSections.map(({ label, key }) => (
                    <Grid key={key} size={{ xs: 12, sm: 4 }}>
                      <Box
                        sx={{
                          aspectRatio: "4 / 3",
                          bgcolor: "grey.100",
                          borderRadius: 2,
                          overflow: "hidden",
                        }}
                      >
                        {submission[key] ? (
                          <Box
                            component="img"
                            src={resolveAssetUrl(submission[key])}
                            alt={label}
                            loading="lazy"
                            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <Box
                            sx={{
                              display: "grid",
                              height: "100%",
                              placeItems: "center",
                              color: "text.secondary",
                            }}
                          >
                            <Typography variant="body2">No image available</Typography>
                          </Box>
                        )}
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
                        {label}
                      </Typography>
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ mt: 2 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">
                      Review progress
                    </Typography>
                    <Typography variant="caption" color="text.primary" sx={{ fontWeight: 600 }}>
                      {statusDescription(submission.status)}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={statusProgress(submission.status)}
                    aria-label="Review progress"
                    sx={{ height: 7, borderRadius: 99, bgcolor: "action.hover" }}
                  />
                </Box>

                {submission.note && (
                  <Typography color="text.secondary" sx={{ mt: 2 }}>
                    <Box component="span" sx={{ color: "text.primary", fontWeight: 600 }}>
                      Note:
                    </Box>{" "}
                    {submission.note}
                  </Typography>
                )}

                {submission.pdfUrl && (
                  <Button
                    component="a"
                    href={resolveAssetUrl(submission.pdfUrl)}
                    target="_blank"
                    rel="noreferrer"
                    variant="outlined"
                    sx={{ mt: 2 }}
                  >
                    Open report
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Container>
  );
};

export default MySubmissions;
