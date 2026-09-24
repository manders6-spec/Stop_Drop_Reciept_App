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

function RegisterOrganization() {
  const [businessName, setBusinessName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [signupCode, setSignupCode] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/admin-signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          business_name: businessName,
          first_name: firstName,
          last_name: lastName,
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.error || "Could not create organization.");
        return;
      }

      setSignupCode(data.signup_code);
    } catch (err) {
      console.error("ORGANIZATION REGISTRATION ERROR:", err);
      alert("Could not create organization.");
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
          {signupCode ? (
            <Stack spacing={3} alignItems="center">
              <Typography
                variant="h4"
                align="center"
                sx={{ fontWeight: "bold" }}
              >
                Organization Created!
              </Typography>

              <Typography align="center">Your organization code is:</Typography>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: "bold",
                  color: "#ad0000",
                }}
              >
                {signupCode}
              </Typography>

              <Typography variant="body2" align="center" color="text.secondary">
                Give this code to your employees. They will need it when
                creating their accounts.
              </Typography>

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={() => navigate("/")}
              >
                Continue to Login
              </Button>
            </Stack>
          ) : (
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <Typography
                  variant="h4"
                  align="center"
                  sx={{ fontWeight: "bold" }}
                >
                  Register Organization
                </Typography>

                <Typography
                  variant="body2"
                  align="center"
                  color="text.secondary"
                >
                  Create your organization and administrator account.
                </Typography>

                <TextField
                  fullWidth
                  required
                  label="Organization Name"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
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
                >
                  Create Organization
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate("/")}
                >
                  Back to Login
                </Button>
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default RegisterOrganization;
