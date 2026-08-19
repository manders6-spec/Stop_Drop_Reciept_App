import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import API_URL from "../config/api";

function EmployeeDashboard() {
  const [receipts, setReceipts] = useState([]);

  const [editOpen, setEditOpen] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState(null);

  const [editCompany, setEditCompany] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const navigate = useNavigate();

  const user_id = Number(localStorage.getItem("user_id"));

  const loadReceipts = () => {
    fetch(`${API_URL}/receipts/${user_id}`)
      .then((res) => res.json())
      .then((data) => {
        setReceipts(data);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadReceipts();
  }, []);

  useEffect(() => {
    const userId = localStorage.getItem("user_id");
    const role = localStorage.getItem("role");

    if (!userId || role !== "employee") {
      navigate("/");
    }
  }, [navigate]);

  const handleDelete = async (receiptId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this receipt?",
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/receipts/${receiptId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.error || "Could not delete receipt");
        return;
      }

      setReceipts((currentReceipts) =>
        currentReceipts.filter((receipt) => receipt.id !== receiptId),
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

  const handleEditSave = () => {
    if (!editingReceipt) {
      return;
    }

    if (!editCompany || !editAmount || !editDate || !editCategory) {
      alert("Please Complete all required fields.");
      return;
    }

    if (Number(editAmount) <= 0) {
      alert("Amount must be greater than 0.");
      return;
    }

    fetch(`${API_URL}/receipts/${editingReceipt.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id,
        company: editCompany,
        total_amount: editAmount,
        date_of_sale: editDate,
        category: editCategory,
        description: editDescription,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setReceipts((currentReceipts) =>
            currentReceipts.map((receipt) =>
              receipt.id === editingReceipt.id ? data.receipt : receipt,
            ),
          );

          setEditOpen(false);
          setEditingReceipt(null);
        } else {
          alert(data.error || "Could not update receipt.");
        }
      })
      .catch((err) => {
        console.error("EDIT ERROR:", err);
        alert("Could not update receipt.");
      });
  };

  const handleLogout = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("role");

    navigate("/");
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
        <Typography variant="h3" component="h1" align="center" gutterBottom>
          Employee Dashboard
        </Typography>

        <Button variant="outlined" onClick={handleLogout} sx={{ mb: 4 }}>
          Logout
        </Button>

        <Button
          variant="contained"
          onClick={() => navigate("/employee/upload")}
        >
          Upload New Receipt
        </Button>

        <Typography
          variant="body1"
          align="center"
          color="text.secondary"
          sx={{ mb: 5 }}
        >
          Upload receipts and review your submission history.
        </Typography>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mb: 4,
          }}
        ></Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h4" component="h2" sx={{ mb: 3 }}>
            My Receipts
          </Typography>

          {receipts.length === 0 ? (
            <Typography color="text.secondary">No receipts found.</Typography>
          ) : (
            <Grid container spacing={3}>
              {receipts.map((receipt) => (
                <Grid key={receipt.id} size={{ xs: 12, sm: 6, md: 4 }}>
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
                          "_blank",
                        )
                      }
                    />

                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {receipt.company}
                      </Typography>

                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Amount:</strong> $
                        {Number(receipt.total_amount).toFixed(2)}
                      </Typography>

                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Date:</strong>{" "}
                        {new Date(receipt.date_of_sale).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </Typography>

                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Category:</strong> {receipt.category}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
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

        <Dialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Edit Receiept</DialogTitle>

          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                label="Company"
                value={editCompany}
                onChange={(e) => setEditCompany(e.target.value)}
              />

              <TextField
                label="Amount"
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
              />

              <TextField
                label="Date of Sale"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />

              <TextField
                label="Category"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
              />

              <TextField
                label="Description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>

            <Button variant="contained" onClick={handleEditSave}>
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default EmployeeDashboard;
