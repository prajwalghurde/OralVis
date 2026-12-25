import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#087e8b",
      dark: "#075e68",
    },
    secondary: {
      main: "#b85a36",
      dark: "#934529",
    },
    success: {
      main: "#247a65",
    },
    warning: {
      main: "#c87519",
    },
    error: {
      main: "#b94444",
    },
    background: {
      default: "#f4f8fa",
      paper: "#ffffff",
    },
    text: {
      primary: "#17313a",
      secondary: "#597078",
    },
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif",
    h5: {
      fontWeight: 600,
    },
    h1: {
      fontWeight: 700,
      letterSpacing: "-0.04em",
    },
    button: {
      textTransform: "none", // No all-caps
      fontWeight: 500,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
            border: "1px solid #e3ecee",
            borderRadius: "18px",
            boxShadow: "0 12px 34px rgba(23, 49, 58, 0.07)",
          },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          minHeight: 44,
          padding: "8px 18px",
          fontWeight: 600,
          transition: "transform 160ms ease, box-shadow 160ms ease",
          "&:hover": {
            transform: "translateY(-1px)",
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background:
            "linear-gradient(105deg, #075e68 0%, #087e8b 68%, #0d929d 100%)",
          boxShadow: "0 4px 18px rgba(8, 70, 76, 0.12)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: "#48636a",
          fontWeight: 700,
          backgroundColor: "#f4f8f9",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
  },
});

export default theme;
