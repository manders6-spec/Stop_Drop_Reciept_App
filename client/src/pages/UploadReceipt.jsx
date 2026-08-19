import { useRef, useState } from "react";
import API_URL from "../config/api";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
function UploadReceipt() {
  const [file, setFile] = useState(null);
  const [company, setCompany] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const fileInputRef = useRef(null);

  const user_id = Number(localStorage.getItem("user_id"));
  const role = localStorage.getItem("role");

  const navigate = useNavigate();

  if (!user_id || role !== "employee") {
    return <Navigate to="/" replace />;
  }

  const handleUpload = () => {
    if (!file) {
      alert("Please select a receipt image.");
      return;
    }

    if (!company || !amount || !date || !category) {
      alert("Please complete all required fields.");
      return;
    }

    if (Number(amount) <= 0) {
      alert("Amount must be greater than 0.");
      return;
    }

    const formData = new FormData();

    formData.append("image", file);
    formData.append("user_id", user_id);
    formData.append("company", company);
    formData.append("total_amount", amount);
    formData.append("date_of_sale", date);
    formData.append("category", category);
    formData.append("description", description);

    fetch(`${API_URL}/receipts`, {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("UPLOAD RESPONSE:", data);

        if (data.success) {
          setFile(null);

          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }

          setCompany("");
          setAmount("");
          setDate("");
          setCategory("");
          setDescription("");

          navigate("/employee");
        } else {
          alert(data.error || "Upload failed.");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("Upload failed");
      });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "background.default",
        py: 6,
      }}
    >
      <Container maxWidth="md">
        <Button variant="contained" onClick={() => navigate("/employee")}>
          Back to Dashboard
        </Button>
        <Typography variant="h3" component="h1" align="center" gutterBottom>
          Upload Receipt
        </Typography>

        <Typography
          variant="body1"
          align="center"
          color="text.secondary"
          sx={{ mb: 5 }}
        >
          Add a new receipt to your account.
        </Typography>

        <Card
          sx={{
            maxWidth: 700,
            mx: "auto",
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Stack spacing={3}>
              <Box>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                >
                  Choose Receipt
                  <input
                    type="file"
                    hidden
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </Button>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {file ? file.name : "No file selected"}
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    fullWidth
                    required
                    inputProps={{
                      min: 0.01,
                      step: 0.01,
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Date of Sale"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    fullWidth
                    required
                    sx={{
                      "& input[type='date']:not(:focus):invalid::-webkit-datetime-edit":
                        {
                          color: "transparent",
                        },
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    fullWidth
                    required
                  />
                </Grid>
              </Grid>

              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
                multiline
                rows={3}
              />

              <Button variant="contained" onClick={handleUpload} size="large">
                Upload Receipt
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}

export default UploadReceipt;
