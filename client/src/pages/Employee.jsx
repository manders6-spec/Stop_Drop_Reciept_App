import { useRef, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Container,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import API_URL from "../config/api";

function EmployeeDashboard() {
  const [file, setFile] = useState(null);
  const [company, setCompany] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [receipts, setReceipts] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState(null);

  const [editCompany, setEditCompany] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const fileInputRef = useRef(null);

  const user_id = Number(localStorage.getItem("user_id"));

  const loadReceipts = () => {
    fetch(`${API_URL}/receipts/${user_id}`)
      .then((res) => res.json())
      .then((data) => {
        setReceipts(data);
        setShowHistory(true);
      })
      .catch((err) => console.error(err));
  };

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

          loadReceipts();
        } else {
          alert(data.error || "Upload failed.");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("Upload failed");
      });
  };

  const handleDelete = async (receiptId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this receipt?"
  );

  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/receipts/${receiptId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      alert(data.error || "Could not delete receipt");
      return;
    }

    setReceipts((currentReceipts) =>
      currentReceipts.filter(
        (receipt) => receipt.id !== receiptId
      )
    );
  } catch (err) {
    console.error("DELETE ERROR:", err);
    alert("Something went wrong while deleting the receipt");
  }
};

  const handleEditClick = (receipt) => {
  setEditingReceipt(receipt);

  setEditCompany(receipt.company || "");
  setEditAmount(receipt.total_amount || "");
  setEditCategory(receipt.category || "");
  setEditDescription(receipt.description || "");

  if (receipt.date_of_sale) {
    const formattedDate = new Date(receipt.date_of_sale)
      .toISOString()
      .split("T")[0];

    setEditDate(formattedDate);
  } else {
    setEditDate("");
  }

  setEditOpen(true);
};

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "background.default",
        py: 6,
      }}
    >
      <Container maxWidth="lg">
        <Typography
          variant="h3"
          component="h1"
          align="center"
          gutterBottom
        >
          Employee Dashboard
        </Typography>

        <Typography
          variant="body1"
          align="center"
          color="text.secondary"
          sx={{ mb: 5 }}
        >
          Upload receipts and review your submission history.
        </Typography>

        <Card
          sx={{
            maxWidth: 700,
            mx: "auto",
            mb: 6,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Stack spacing={3}>
              <Typography
                variant="h5"
                component="h2"
                sx={{ mb: 3 }}
              >
                Upload Receipt
              </Typography>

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

              <Button
                variant="contained"
                onClick={handleUpload}
                size="large"
              >
                Upload Receipt
              </Button>
            </Stack>
          </CardContent>
        </Card>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mb: 4,
        }}
      >
        <Button
          variant="contained"
          onClick={loadReceipts}
        >
          View My Receipts
        </Button>
      </Box>
        {showHistory && (
  <Box sx={{ mt: 4 }}>
    <Typography
      variant="h4"
      component="h2"
      sx={{ mb: 3 }}
    >
      My Receipts
    </Typography>

    {receipts.length === 0 ? (
      <Typography color="text.secondary">
        No receipts found.
      </Typography>
    ) : (
      <Grid container spacing={3}>
        {receipts.map((receipt) => (
          <Grid
            key={receipt.id}
            size={{ xs: 12, sm: 6, md: 4 }}
          >
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardMedia
                component="img"
                image={`${API_URL}/uploads/${receipt.filename}`}
                alt={`Receipt from ${receipt.company}`}
                sx={{
                  height: 220,
                  objectFit: "contain",
                  backgroundColor: "grey.100",
                  cursor: "pointer",
                }}
                onClick={() =>
                  window.open(
                    `${API_URL}/uploads/${receipt.filename}`,
                    "_blank"
                  )
                }
              />

              <CardContent sx={{ flexGrow: 1 }}>
                <Typography
                  variant="h6"
                  component="h3"
                  gutterBottom
                >
                  {receipt.company}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Amount:</strong> $
                  {Number(receipt.total_amount).toFixed(2)}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Date:</strong>{" "}
                  {new Date(
                    receipt.date_of_sale
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Category:</strong> {receipt.category}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {receipt.description || "No description provided."}
                </Typography>
              </CardContent>

              <CardActions sx={{ px: 2, pb: 2 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => handleEditClick(receipt)}                  
                >
                  Edit
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  onClick={() => handleDelete(receipt.id)}                 
                >
                  Delete
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    )}
  </Box>
)}
        
      </Container>
    </Box>
  );
}

export default EmployeeDashboard;