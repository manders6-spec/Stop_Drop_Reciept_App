import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import API_URL from "../config/api";

function EmployeeDashboard() {
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date_of_sale");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [company, setCompany] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const fileInputRef = useRef(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState(null);
  const [viewReceipt, setViewReceipt] = useState(null);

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

  const formatOCRDate = (ocrDate) => {
    if (!ocrDate) {
      return "";
    }

    const parts = ocrDate.split("/");

    if (parts.length !== 3) {
      return "";
    }

    let [month, day, year] = parts;

    const monthNumber = Number(month);
    const dayNumber = Number(day);

    if (year.length === 2) {
      year = `20${year}`;
    }

    const yearNumber = Number(year);

    if (
      monthNumber < 1 ||
      monthNumber > 12 ||
      dayNumber < 1 ||
      dayNumber > 31
    ) {
      return "";
    }

    const testDate = new Date(yearNumber, monthNumber - 1, dayNumber);

    if (
      testDate.getFullYear() !== yearNumber ||
      testDate.getMonth() !== monthNumber - 1 ||
      testDate.getDate() !== dayNumber
    ) {
      return "";
    }

    month = String(monthNumber).padStart(2, "0");
    day = String(dayNumber).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleOCR = async () => {
    if (!file) {
      alert("Please select a receipt image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setOcrLoading(true);

    try {
      const response = await fetch(`${API_URL}/ocr`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.error || "Could not scan receipt.");
        return;
      }

      setCompany(data.company || "");
      setAmount(data.amount || "");
      setDate(formatOCRDate(data.date));

      console.log("OCR RESULT:", data);
    } catch (err) {
      console.error("OCR ERROR:", err);
      alert("Could not scan receipt.");
    } finally {
      setOcrLoading(false);
    }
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

          setUploadOpen(false);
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

  const handleUploadCancel = () => {
    setFile(null);
    setCompany("");
    setAmount("");
    setDate("");
    setCategory("");
    setDescription("");
    setOcrLoading(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setUploadOpen(false);
  };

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
    localStorage.removeItem("business_id");

    navigate("/");
  };

  const filteredReceipts = receipts.filter((receipt) => {
    const searchTerms = search.toLowerCase().split(" ").filter(Boolean);

    const date = new Date(receipt.date_of_sale);

    const readableDate = date
      .toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
      .toLowerCase();

    const fullReadableDate = date
      .toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      .toLowerCase();

    const numericDate = date.toLocaleDateString("en-US");
    const amount = Number(receipt.total_amount).toFixed(2);

    const searchableText = `
    ${receipt.company || ""}
    ${receipt.category || ""}
    ${receipt.description || ""}
    ${readableDate}
    ${fullReadableDate}
    ${numericDate}
    ${amount}
  `.toLowerCase();

    return searchTerms.every((term) => searchableText.includes(term));
  });
  const sortedReceipts = [...filteredReceipts].sort((a, b) => {
    let valueA = a[sort];
    let valueB = b[sort];

    if (sort === "total_amount") {
      valueA = Number(valueA);
      valueB = Number(valueB);
    }

    if (sort === "date_of_sale") {
      valueA = new Date(valueA);
      valueB = new Date(valueB);
    }

    if (typeof valueA === "string") {
      valueA = valueA.toLowerCase();
      valueB = valueB.toLowerCase();
    }

    if (valueA < valueB) {
      return sortDirection === "asc" ? -1 : 1;
    }

    if (valueA > valueB) {
      return sortDirection === "asc" ? 1 : -1;
    }

    return 0;
  });

  const start = page * rowsPerPage;
  const end = start + rowsPerPage;
  const paginatedReceipts = sortedReceipts.slice(start, end);

  const handleSort = (field) => {
    if (sort === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSort(field);
      setSortDirection("asc");
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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

        <Button variant="contained" onClick={() => setUploadOpen(true)}>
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

          <TextField
            label="Search Receipts"
            placeholder="Search by date, company, amount, or category"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            sx={{
              mb: 3,
              maxWidth: 400,
            }}
          />

          {receipts.length === 0 ? (
            <Typography color="text.secondary">No receipts found.</Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell
                      onClick={() => handleSort("date_of_sale")}
                      sx={{ cursor: "pointer" }}
                    >
                      <strong>
                        Date{" "}
                        {sort === "date_of_sale" &&
                          (sortDirection === "asc" ? "↑" : "↓")}
                      </strong>
                    </TableCell>

                    <TableCell
                      onClick={() => handleSort("company")}
                      sx={{ cursor: "pointer" }}
                    >
                      <strong>
                        Company{" "}
                        {sort === "company" &&
                          (sortDirection === "asc" ? "↑" : "↓")}
                      </strong>
                    </TableCell>

                    <TableCell
                      onClick={() => handleSort("total_amount")}
                      sx={{ cursor: "pointer" }}
                    >
                      <strong>
                        Amount{" "}
                        {sort === "total_amount" &&
                          (sortDirection === "asc" ? "↑" : "↓")}
                      </strong>
                    </TableCell>

                    <TableCell
                      onClick={() => handleSort("category")}
                      sx={{ cursor: "pointer" }}
                    >
                      <strong>
                        Category{" "}
                        {sort === "category" &&
                          (sortDirection === "asc" ? "↑" : "↓")}
                      </strong>
                    </TableCell>

                    <TableCell>
                      <strong>Actions</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedReceipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell>
                        {new Date(receipt.date_of_sale).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </TableCell>

                      <TableCell>{receipt.company}</TableCell>

                      <TableCell>
                        ${Number(receipt.total_amount).toFixed(2)}
                      </TableCell>

                      <TableCell>{receipt.category}</TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={1}>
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

                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setViewReceipt(receipt)}
                          >
                            View
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={sortedReceipts.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </TableContainer>
          )}
        </Box>
      </Container>
      {/*upload reciept dialog box*/}
      <Dialog
        open={uploadOpen}
        onClose={handleUploadCancel}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Upload Receipt</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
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

              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {file ? file.name : "No file selected"}
              </Typography>

              <Button
                variant="contained"
                onClick={handleOCR}
                disabled={!file || ocrLoading}
                sx={{ mt: 2 }}
                startIcon={ocrLoading ? <CircularProgress size={18} /> : null}
              >
                {ocrLoading ? "Scanning Receipt..." : "Scan Receipt"}
              </Button>
            </Box>

            <TextField
              label="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              fullWidth
              required
            />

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

            <TextField
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={handleUploadCancel}>
            Cancel
          </Button>

          <Button variant="contained" onClick={handleUpload}>
            Upload Receipt
          </Button>
        </DialogActions>
      </Dialog>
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
      <Dialog
        open={viewReceipt !== null}
        onClose={() => setViewReceipt(null)}
        maxWidth="md"
      >
        <DialogTitle>Receipt</DialogTitle>

        <DialogContent>
          {viewReceipt && (
            <img
              src={`${API_URL}/uploads/${viewReceipt.filename}`}
              alt={`Receipt from ${viewReceipt.company}`}
              style={{
                width: "100%",
                height: "auto",
              }}
            />
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setViewReceipt(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default EmployeeDashboard;
