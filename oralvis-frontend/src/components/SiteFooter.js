import { Box, Container, Link as MuiLink, Typography } from "@mui/material";
import { Link } from "react-router-dom";

const SiteFooter = () => (
  <Box
    component="footer"
    sx={{
      mt: "auto",
      borderTop: "1px solid",
      borderColor: "divider",
      bgcolor: "background.paper",
    }}
  >
    <Container
      maxWidth="lg"
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: 1.5,
        py: 2,
      }}
    >
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          OralVis
        </Typography>
        <Typography variant="caption" color="text.secondary">
          A clearer way to share oral health cases.
        </Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: { xs: 1, sm: 2 },
        }}
      >
        <MuiLink
          component={Link}
          to="/"
          underline="hover"
          color="text.secondary"
          variant="caption"
        >
          Home
        </MuiLink>
        <Typography variant="caption" color="text.secondary">
          Screening support only — not a diagnosis.
        </Typography>
      </Box>
    </Container>
  </Box>
);

export default SiteFooter;
