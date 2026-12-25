import { Link } from "react-router-dom";
import { Box, Button, Container, Typography } from "@mui/material";

const NotFound = () => (
  <Container maxWidth="sm">
    <Box className="page-enter" sx={{ py: { xs: 6, sm: 8 }, textAlign: "center" }}>
      <Typography variant="overline" color="primary">
        Page not found
      </Typography>
      <Typography variant="h3" sx={{ mt: 1, mb: 2 }}>
        This page isn&apos;t here.
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        The link may be outdated, or the page may have moved.
      </Typography>
      <Button component={Link} to="/" variant="contained">
        Back to home
      </Button>
    </Box>
  </Container>
);

export default NotFound;
