import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const links = !token
    ? [
        { label: "Sign in", path: "/login" },
        { label: "Create account", path: "/register", primary: true },
      ]
    : role === "patient"
      ? [
          { label: "Upload images", path: "/upload" },
          { label: "My submissions", path: "/my-submissions" },
        ]
      : role === "admin"
        ? [{ label: "Reviewer dashboard", path: "/admin/dashboard" }]
        : [];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setMenuAnchor(null);
    navigate("/");
  };

  const renderLinks = (mobile = false) =>
    links.map(({ label, path, primary }) =>
      mobile ? (
        <MenuItem
          key={path}
          selected={location.pathname === path}
          onClick={() => {
            setMenuAnchor(null);
            navigate(path);
          }}
        >
          {label}
        </MenuItem>
      ) : (
        <Button
          key={path}
          component={Link}
          to={path}
          color="inherit"
          variant={primary ? "contained" : "text"}
          aria-current={location.pathname === path ? "page" : undefined}
          sx={{
            borderRadius: 2.5,
            bgcolor:
              primary || location.pathname === path
                ? "rgba(255,255,255,0.16)"
                : "transparent",
            fontWeight: location.pathname === path ? 700 : 600,
            "&:hover": { bgcolor: "rgba(255,255,255,0.16)" },
          }}
        >
          {label}
        </Button>
      )
    );

  return (
    <AppBar position="sticky" color="primary" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ width: "100%", maxWidth: 1200, mx: "auto", minHeight: 68, px: { xs: 2, sm: 3 } }}>
        <Typography
          component={Link}
          to="/"
          variant="h6"
          sx={{ flexGrow: 1, color: "inherit", textDecoration: "none", fontWeight: 700, letterSpacing: "-0.02em" }}
        >
          OralVis
          <Typography component="span" variant="caption" sx={{ display: "block", opacity: 0.8, lineHeight: 1 }}>
            ORAL HEALTH PORTAL
          </Typography>
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: "none", sm: "flex" } }}>
          {renderLinks()}
          {token && (
            <Button color="inherit" onClick={handleLogout} sx={{ ml: 0.5 }}>
              Sign out
            </Button>
          )}
        </Stack>

        <IconButton
          color="inherit"
          aria-label="Open navigation menu"
          aria-controls={menuAnchor ? "mobile-navigation" : undefined}
          aria-haspopup="true"
          aria-expanded={menuAnchor ? "true" : undefined}
          onClick={(event) => setMenuAnchor(event.currentTarget)}
          sx={{ display: { xs: "inline-flex", sm: "none" } }}
        >
          <MenuRoundedIcon />
        </IconButton>
        <Menu
          id="mobile-navigation"
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
          sx={{ display: { xs: "block", sm: "none" } }}
        >
          {renderLinks(true)}
          {token && <MenuItem onClick={handleLogout}>Sign out</MenuItem>}
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
