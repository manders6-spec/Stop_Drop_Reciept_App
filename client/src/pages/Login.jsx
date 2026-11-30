import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../config/api";

import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Stack,
} from "@mui/material";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("LOGIN RESPONSE:", data);

        if (data.success) {
          localStorage.setItem("user_id", data.user_id);
          localStorage.setItem("role", data.role);
          localStorage.setItem("business_id", data.business_id);
          localStorage.setItem("first_name", data.first_name);
          localStorage.setItem("business_name", data.business_name);

          if (data.role === "admin") {
            window.location.href = "/admin";
          } else {
            window.location.href = "/employee";
          }
        } else {
          alert(data.error || "Invalid username or password.");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("Server error");
      });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleLogin();
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f5f5f5",
        px: 2,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 400,
          padding: 3,
          borderRadius: "12px",
          boxShadow: "0 8px 24px",
        }}
      >
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={3} alignItems="center">
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  width: "100%",
                }}
              >
                <Box
                  component="img"
                  src="/logo.png"
                  alt="Stop Drop Receipt Logo"
                  sx={{
                    width: 200,
                    maxWidth: "100%",
                    height: "auto",
                  }}
                />
              </Box>

              <Typography
                variant="overline"
                align="center"
                sx={{
                  color: "#ad0000",
                  fontWeight: 700,
                  letterSpacing: 3,
                  fontSize: "0.9rem",
                }}
              >
                Simple Receipt Management
              </Typography>

              <Box
                sx={{
                  width: "100%",
                  height: "2px",
                  background:
                    "linear-gradient(to right, #ff9800, #c62828, #ff9800)",
                  borderRadius: 2,
                }}
              />

              <TextField
                fullWidth
                required
                label="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": {
                      borderColor: "#bdbdbd",
                    },
                    "&:hover fieldset": {
                      borderColor: "#ad0000",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#ad0000",
                      borderWidth: 2,
                    },
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#ad0000",
                  },
                }}
              />

              <TextField
                fullWidth
                required
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": {
                      borderColor: "#bdbdbd",
                    },
                    "&:hover fieldset": {
                      borderColor: "#ad0000",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#ad0000",
                      borderWidth: 2,
                    },
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#ad0000",
                  },
                }}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                sx={{
                  backgroundColor: "#ad0000",
                  borderRadius: 2,
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: "bold",
                  py: 1.2,
                  transition: "all 0.2s ease",

                  "&:hover": {
                    backgroundColor: "#c62828",
                    transform: "translateY(-2px)",
                    boxShadow: 6,
                  },
                }}
              >
                Login
              </Button>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ width: "100%" }}
              >
                <Button
                  variant="outlined"
                  onClick={() => navigate("/register-employee")}
                  sx={{
                    flex: 1,
                    color: "#ad0000",
                    borderColor: "#ad0000",
                    borderWidth: 2,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: "bold",
                    py: 1.2,

                    "&:hover": {
                      backgroundColor: "#ad0000",
                      borderColor: "#ad0000",
                      borderWidth: 2,
                      color: "white",
                    },
                  }}
                >
                  Register Employee
                </Button>

                <Button
                  variant="outlined"
                  onClick={() => navigate("/register-organization")}
                  sx={{
                    flex: 1,
                    color: "#ad0000",
                    borderColor: "#ad0000",
                    borderWidth: 2,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: "bold",
                    py: 1.2,

                    "&:hover": {
                      backgroundColor: "#ad0000",
                      borderColor: "#ad0000",
                      borderWidth: 2,
                      color: "white",
                    },
                  }}
                >
                  Register Organization
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Login;
