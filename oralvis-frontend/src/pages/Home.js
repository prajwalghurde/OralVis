import { Link } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import PhotoCameraBackOutlinedIcon from "@mui/icons-material/PhotoCameraBackOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import backgroundImage from "../image.png";
import "./Home.css";

const workflow = [
  {
    number: "01",
    title: "Capture the views",
    description:
      "Share upper, front, and lower images in one organized patient submission.",
    icon: <PhotoCameraBackOutlinedIcon />,
    accent: "#087e8b",
  },
  {
    number: "02",
    title: "Review together",
    description:
      "Reviewers can inspect each image and mark observations directly on the case.",
    icon: <RateReviewOutlinedIcon />,
    accent: "#b85a36",
  },
  {
    number: "03",
    title: "Keep the report",
    description:
      "Generate a PDF summary and find it alongside the original submission.",
    icon: <PictureAsPdfOutlinedIcon />,
    accent: "#5b70b5",
  },
];

const Home = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const primaryPath =
    token && role === "patient"
      ? "/upload"
      : token && role === "admin"
        ? "/admin/dashboard"
        : "/register";
  const primaryLabel =
    token && role === "patient"
      ? "Start a submission"
      : token && role === "admin"
        ? "Open reviewer dashboard"
        : "Create a patient account";

  return (
    <Box sx={{ flex: 1, pb: { xs: 6, md: 9 } }}>
      <Box component="section" className="home-hero">
        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Box className="home-hero__grid">
            <Box className="home-hero__copy">
              <Chip
                icon={<HealthAndSafetyOutlinedIcon />}
                label="ORAL HEALTH SCREENING PORTAL"
                className="home-hero__eyebrow"
              />
              <Typography
                variant="h1"
                component="h1"
                sx={{
                  maxWidth: 620,
                  mt: 2.5,
                  fontSize: { xs: "2.8rem", sm: "3.7rem", lg: "4.35rem" },
                  lineHeight: 1.04,
                }}
              >
                Every case deserves a{" "}
                <Box component="span" className="home-hero__highlight">
                  clearer view.
                </Box>
              </Typography>
              <Typography
                sx={{
                  maxWidth: 520,
                  mt: 2.5,
                  color: "rgba(255,255,255,0.78)",
                  fontSize: { xs: "1rem", md: "1.1rem" },
                  lineHeight: 1.8,
                }}
              >
                OralVis brings patient image submissions, reviewer annotations,
                and PDF reports into one calm, organized workflow.
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{ mt: 3.5, alignItems: { xs: "stretch", sm: "center" } }}
              >
                <Button
                  component={Link}
                  to={primaryPath}
                  variant="contained"
                  endIcon={<ArrowForwardRoundedIcon />}
                  className="home-hero__primary-action"
                >
                  {primaryLabel}
                </Button>
                {!token && (
                  <Button
                    component={Link}
                    to="/login"
                    variant="outlined"
                    className="home-hero__secondary-action"
                  >
                    Sign in
                  </Button>
                )}
                {token && role === "patient" && (
                  <Button
                    component={Link}
                    to="/my-submissions"
                    variant="outlined"
                    className="home-hero__secondary-action"
                  >
                    View my submissions
                  </Button>
                )}
              </Stack>

              <Stack
                direction="row"
                useFlexGap
                flexWrap="wrap"
                spacing={{ xs: 1.5, sm: 2.5 }}
                sx={{ mt: 4, color: "rgba(255,255,255,0.75)" }}
              >
                {["3 image views", "Image annotations", "PDF summary"].map((item) => (
                  <Stack key={item} direction="row" spacing={0.75} alignItems="center">
                    <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: "#8ed7c5" }} />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>

            <Box className="home-hero__visual">
              <Box className="home-hero__photo-frame">
                <Box
                  component="img"
                  src={backgroundImage}
                  alt="Tooth model and dental tools on a clinical blue surface"
                  className="home-hero__photo"
                />
                <Box className="home-hero__photo-shade" />
                <Chip
                  label="A patient-first review flow"
                  className="home-hero__photo-label"
                  icon={<CheckCircleOutlineRoundedIcon />}
                />
              </Box>
              <Card className="home-hero__workflow-card">
                <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
                  <Stack direction="row" alignItems="center" spacing={1.25}>
                    <Box className="home-hero__workflow-icon">
                      <HealthAndSafetyOutlinedIcon />
                    </Box>
                    <Box>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        sx={{ fontWeight: 700 }}
                      >
                        ONE CONNECTED WORKFLOW
                      </Typography>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, lineHeight: 1.25 }}
                      >
                        From images to report
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25, lineHeight: 1.65 }}>
                    Keep the case, its review, and its report together in one place.
                  </Typography>
                </CardContent>
              </Card>
              <Box className="home-hero__orbit home-hero__orbit--one" />
              <Box className="home-hero__orbit home-hero__orbit--two" />
            </Box>
          </Box>
        </Container>
        <Box className="home-hero__glow" />
      </Box>

      <Container maxWidth="lg">
        <Box component="section" sx={{ pt: { xs: 5, md: 6.5 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "flex-start", md: "flex-end" }}
            justifyContent="space-between"
            spacing={2}
            sx={{ mb: 3.5 }}
          >
            <Box>
              <Typography
                variant="overline"
                color="primary"
                sx={{ fontWeight: 700, letterSpacing: "0.1em" }}
              >
                SIMPLE BY DESIGN
              </Typography>
              <Typography variant="h3" sx={{ mt: 0.5, fontSize: { xs: "2rem", md: "2.65rem" } }}>
                One case. Three clear steps.
              </Typography>
            </Box>
            <Typography color="text.secondary" sx={{ maxWidth: 410, lineHeight: 1.7 }}>
              A straightforward way for patients to share images and reviewers to
              organize the follow-up.
            </Typography>
          </Stack>

          <Box className="home-workflow-grid">
            {workflow.map((step) => (
              <Card key={step.number} className="home-workflow-card">
                <CardContent sx={{ p: { xs: 2.25, md: 2.5 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box
                      className="home-workflow-card__icon"
                      sx={{ "--step-accent": step.accent }}
                    >
                      {step.icon}
                    </Box>
                    <Typography
                      variant="overline"
                      color="text.disabled"
                      sx={{ fontWeight: 700 }}
                    >
                      STEP {step.number}
                    </Typography>
                  </Stack>
                  <Typography variant="h6" sx={{ mt: 1.75, mb: 0.5, fontWeight: 700 }}>
                    {step.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {step.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        <Box component="section" className="home-note">
          <Box className="home-note__icon">
            <HealthAndSafetyOutlinedIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              A clearer process, with people at the center.
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.7 }}>
              OralVis supports image sharing and case review. It is not a substitute
              for professional dental advice or an in-person diagnosis.
            </Typography>
          </Box>
          <Button
            component={Link}
            to={primaryPath}
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{ flexShrink: 0, ml: { md: "auto" } }}
          >
            {primaryLabel}
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
