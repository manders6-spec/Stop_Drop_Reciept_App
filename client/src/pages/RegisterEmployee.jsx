import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Stack,
} from "@mui/material";
import API_URL from "../config/api";

function RegisterEmployee() {
  const [signupCode, setSignupCode] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/employee-signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          signup_code: signupCode,
          first_name: firstName,
          last_name: lastName,
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.error || "Could not create account.");
        return;
      }

      alert(
        `Account created successfully for ${data.business_name}! You can now log in.`,
      );

      navigate("/");
    } catch (err) {
      console.error("EMPLOYEE REGISTRATION ERROR:", err);
      alert("Could not create account.");
    }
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
        py: 4,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 450,
          padding: 3,
          borderRadius: "12px",
          boxShadow: "0 8px 24px",
        }}
      >
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <Typography
                variant="h4"
                align="center"
                sx={{ fontWeight: "bold" }}
              >
                Register Employee
              </Typography>

              <Typography variant="body2" align="center" color="text.secondary">
                Enter the organization code provided by your administrator.
              </Typography>

              <TextField
                fullWidth
                required
                label="Organization Code"
                value={signupCode}
                onChange={(event) => setSignupCode(event.target.value)}
              />

              <TextField
                fullWidth
                required
                label="First Name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
              />

              <TextField
                fullWidth
                required
                label="Last Name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
              />

              <TextField
                fullWidth
                required
                label="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />

              <TextField
                fullWidth
                required
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />

              <TextField
                fullWidth
                required
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                sx={{
                  backgroundColor: "#ad0000",
                  textTransform: "none",
                  fontWeight: "bold",
                }}
              >
                Create Account
              </Button>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate("/")}
                sx={{
                  color: "#ad0000",
                  borderColor: "#ad0000",
                  textTransform: "none",
                  fontWeight: "bold",
                }}
              >
                Back to Login
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default RegisterEmployee;
