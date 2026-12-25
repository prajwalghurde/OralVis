import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import HealthAndSafetyOutlinedIcon from "@mui/icons-material/HealthAndSafetyOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import backgroundImage from "../image.png";
import "./AuthPageLayout.css";

const AuthPageLayout = ({
  eyebrow,
  title,
  description,
  panelHeading,
  panelDescription,
  children,
  footer,
}) => (
  <Container
    maxWidth="lg"
    className="page-enter"
    sx={{ display: "flex", flex: 1, alignItems: "center", py: { xs: 2.5, md: 4 } }}
  >
    <Box className="auth-layout">
      <Box className="auth-panel">
        <Box
          component="img"
          src={backgroundImage}
          alt=""
          aria-hidden="true"
          className="auth-panel__image"
        />
        <Box className="auth-panel__shade" />
        <Chip
          icon={<HealthAndSafetyOutlinedIcon />}
          label="ORAL HEALTH SCREENING"
          className="auth-panel__badge"
        />
        <Box className="auth-panel__copy">
          <Typography variant="h3" component="h2" sx={{ fontSize: { xs: "1.8rem", md: "2.25rem" } }}>
            {panelHeading}
          </Typography>
          <Typography sx={{ mt: 1, color: "rgba(255,255,255,0.8)", lineHeight: 1.7 }}>
            {panelDescription}
          </Typography>
          <Stack className="auth-panel__features" spacing={1.1} sx={{ mt: 2.5 }}>
            {["Three dental image views", "Reviewer annotations", "PDF case summary"].map((feature) => (
              <Stack key={feature} direction="row" alignItems="center" spacing={1}>
                <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: "#9ce0cb" }} />
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.9)" }}>
                  {feature}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>

      <Card className="ui-card auth-form-card">
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Typography
            variant="overline"
            color="primary"
            sx={{ fontWeight: 700, letterSpacing: "0.1em" }}
          >
            {eyebrow}
          </Typography>
          <Typography variant="h4" component="h1" sx={{ mt: 0.35 }}>
            {title}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75, mb: 2, lineHeight: 1.6 }}>
            {description}
          </Typography>
          {children}
          <Divider sx={{ my: 2 }} />
          {footer}
        </CardContent>
      </Card>
    </Box>
  </Container>
);

export default AuthPageLayout;
