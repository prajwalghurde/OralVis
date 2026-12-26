import { Box, Stack, Typography } from "@mui/material";

const PageHeader = ({ eyebrow, title, description, actions, icon }) => (
  <Stack
    className="page-enter"
    direction={{ xs: "column", sm: "row" }}
    justifyContent="space-between"
    alignItems={{ xs: "flex-start", sm: "flex-end" }}
    spacing={1.5}
    sx={{ mb: 2.5 }}
  >
    <Stack direction="row" alignItems="flex-start" spacing={1.5} sx={{ minWidth: 0 }}>
      {icon && <Box className="page-header__icon">{icon}</Box>}
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography
            variant="overline"
            color="primary"
            sx={{ fontWeight: 700, letterSpacing: "0.08em" }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography
          variant="h4"
          component="h1"
          sx={{ mt: eyebrow ? 0.25 : 0, overflowWrap: "anywhere" }}
        >
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 0.65, maxWidth: 760, lineHeight: 1.65 }}>
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
    {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
  </Stack>
);

export default PageHeader;
