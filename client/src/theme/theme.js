import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#ad0000",
      dark: "#8f0000",
      light: "#c62828",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#ff9800",
    },
    background: {
      default: "#f5f5f5",
      paper: "#ffffff",
    },
  },

  shape: {
    borderRadius: 8,
  },

  typography: {
    fontFamily: "Arial, sans-serif",

    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingTop: 10,
          paddingBottom: 10,
          transition: "all 0.2s ease",
        },

        containedPrimary: {
          "&:hover": {
            backgroundColor: "#c62828",
            transform: "translateY(-2px)",
            boxShadow: 6,
          },
        },

        outlinedPrimary: {
          borderWidth: 2,

          "&:hover": {
            borderWidth: 2,
            backgroundColor: "#ad0000",
            color: "#ffffff",
          },
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        fullWidth: true,
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#ad0000",
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#ad0000",
            borderWidth: 2,
          },
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          "&.Mui-focused": {
            color: "#ad0000",
          },
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.12)",
        },
      },
    },
  },
});

export default theme;
