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
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Stack,
} from "@mui/material";
import Collapse from "@mui/material/Collapse";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DownloadIcon from "@mui/icons-material/Download";
import IconButton from "@mui/material/IconButton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import API_URL from "../config/api";

function AdminDashboard() {
  const [receipts, setReceipts] = useState([]);
  const [openEmployees, setOpenEmployees] = useState({});
  const [sort, setSort] = useState("date_of_sale");
  const [sortDirection, setSortDirection] = useState("desc");
  const [viewReceipt, setViewReceipt] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState(null);
  const [employeePages, setEmployeePages] = useState({});
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [uploadOpen, setUploadOpen] = useState(false);

  const [file, setFile] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [company, setCompany] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const [editCompany, setEditCompany] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [search, setSearch] = useState("");

  const [exportOpen, setExportOpen] = useState(false);
  const [exportEmployee, setExportEmployee] = useState("all");
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [exportFileName, setExportFileName] = useState("receipts");

  useEffect(() => {
    fetch(
      `${API_URL}/receipts?business_id=${localStorage.getItem("business_id")}`,
    )
      .then((res) => res.json())
      .then((data) => setReceipts(data))
      .catch((err) => console.error(err));
  }, []);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const user_id = Number(localStorage.getItem("user_id"));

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
    ${receipt.first_name || ""}
    ${receipt.last_name || ""}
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

  const grouped = filteredReceipts.reduce((acc, r) => {
    const key = r.user_id;

    if (!acc[key]) {
      acc[key] = {
        name: `${r.first_name} ${r.last_name}`,
        items: [],
      };
    }

    acc[key].items.push(r);
    return acc;
  }, {});

  const toggleEmployee = (userId) => {
    setOpenEmployees((current) => ({
      ...current,
      [userId]: !current[userId],
    }));
  };

  const handleSort = (field) => {
    if (sort === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSort(field);
      setSortDirection("asc");
    }
  };

  const handleDelete = async (receiptId, receiptUserId) => {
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
          user_id: receiptUserId,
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
      alert("Please complete all required fields.");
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
        user_id: editingReceipt.user_id,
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
              receipt.id === editingReceipt.id
                ? {
                    ...receipt,
                    ...data.receipt,
                  }
                : receipt,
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

  const handleChangePage = (userId, newPage) => {
    setEmployeePages((currentPages) => ({
      ...currentPages,
      [userId]: newPage,
    }));
  };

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

          fetch(
            `${API_URL}/receipts?business_id=${localStorage.getItem("business_id")}`,
          )
            .then((res) => res.json())
            .then((data) => setReceipts(data))
            .catch((err) => console.error(err));
        } else {
          alert(data.error || "Upload failed.");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("Upload failed.");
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

  const handleExportCSV = () => {
    let exportReceipts = [...receipts];

    if (
      exportStartDate &&
      exportEndDate &&
      new Date(exportStartDate) > new Date(exportEndDate)
    ) {
      alert("Start date cannot be after end date.");
      return;
    }

    if (exportEmployee !== "all") {
      exportReceipts = exportReceipts.filter(
        (receipt) => String(receipt.user_id) === exportEmployee,
      );
    }

    if (exportStartDate) {
      exportReceipts = exportReceipts.filter(
        (receipt) =>
          new Date(receipt.date_of_sale) >= new Date(exportStartDate),
      );
    }

    if (exportEndDate) {
      exportReceipts = exportReceipts.filter(
        (receipt) => new Date(receipt.date_of_sale) <= new Date(exportEndDate),
      );
    }

    if (exportReceipts.length === 0) {
      alert("No receipts match the selected export options.");
      return;
    }

    const headers = [
      "Employee",
      "Date",
      "Company",
      "Amount",
      "Category",
      "Description",
    ];

    const rows = exportReceipts.map((receipt) => [
      `${receipt.first_name} ${receipt.last_name}`,
      new Date(receipt.date_of_sale).toLocaleDateString("en-US"),
      receipt.company,
      Number(receipt.total_amount).toFixed(2),
      receipt.category,
      receipt.description || "",
    ]);

    const csvRows = [headers, ...rows];

    const csvContent = csvRows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const csvFile = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(csvFile);

    const link = document.createElement("a");
    link.href = url;
    const fileName = exportFileName || "receipts";

    link.download = fileName.toLowerCase().endsWith(".csv")
      ? fileName
      : `${fileName}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    setExportOpen(false);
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
          Admin Dashboard
        </Typography>

        <Button variant="contained" onClick={handleLogout} sx={{ mb: 4 }}>
          Logout
        </Button>

        <Button variant="contained" onClick={() => setUploadOpen(true)}>
          Upload Receipt
        </Button>

        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => setExportOpen(true)}
        >
          Export CSV
        </Button>

        <TextField
          label="Search Receipts"
          placeholder="Search by employee, date, company, amount, or category"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setEmployeePages({});
          }}
          sx={{
            mt: 3,
            mb: 3,
            maxWidth: 400,
          }}
        />

        {Object.keys(grouped).map((userId) => {
          const sortedItems = [...grouped[userId].items].sort((a, b) => {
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

          const currentPage = employeePages[userId] || 0;

          const start = currentPage * rowsPerPage;
          const end = start + rowsPerPage;

          const paginatedItems = sortedItems.slice(start, end);

          return (
            <Box key={userId} sx={{ mb: 5 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <IconButton onClick={() => toggleEmployee(userId)}>
                  {openEmployees[userId] ? (
                    <KeyboardArrowUpIcon />
                  ) : (
                    <KeyboardArrowDownIcon />
                  )}
                </IconButton>

                <Typography variant="h5">
                  {grouped[userId].name} ({grouped[userId].items.length}{" "}
                  receipts)
                </Typography>
              </Box>
              <Collapse in={openEmployees[userId]}>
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
                          <strong>Description</strong>
                        </TableCell>

                        <TableCell>
                          <strong>Actions</strong>
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {paginatedItems.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell>
                            {new Date(r.date_of_sale).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </TableCell>

                          <TableCell>{r.company}</TableCell>

                          <TableCell>
                            ${Number(r.total_amount).toFixed(2)}
                          </TableCell>

                          <TableCell>{r.category}</TableCell>

                          <TableCell>{r.description}</TableCell>

                          <TableCell>
                            <Box sx={{ display: "flex", gap: 1 }}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handleEditClick(r)}
                              >
                                Edit
                              </Button>

                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => handleDelete(r.id, r.user_id)}
                              >
                                Delete
                              </Button>

                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setViewReceipt(r)}
                              >
                                View
                              </Button>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <TablePagination
                    component="div"
                    count={sortedItems.length}
                    page={currentPage}
                    onPageChange={(event, newPage) =>
                      handleChangePage(userId, newPage)
                    }
                    rowsPerPage={rowsPerPage}
                    rowsPerPageOptions={[10]}
                  />
                </TableContainer>
              </Collapse>
            </Box>
          );
        })}
      </Container>
      {/* view receipt dialog */}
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
              alt="Receipt"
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
      {/* edit receipt dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Receipt</DialogTitle>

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
              multiline
              rows={3}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            variant="outlined"
            onClick={() => {
              setEditOpen(false);
              setEditingReceipt(null);
            }}
          >
            Cancel
          </Button>

          <Button variant="contained" onClick={handleEditSave}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
      {/*receipt upload dialog*/}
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
      {/*csv dialog box*/}
      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Export Receipts</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Employee"
              value={exportEmployee}
              onChange={(e) => setExportEmployee(e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Employees</MenuItem>

              {Object.keys(
                receipts.reduce((acc, receipt) => {
                  acc[receipt.user_id] = {
                    id: receipt.user_id,
                    name: `${receipt.first_name} ${receipt.last_name}`,
                  };

                  return acc;
                }, {}),
              ).map((userId) => {
                const employee = receipts.find(
                  (receipt) => String(receipt.user_id) === String(userId),
                );

                return (
                  <MenuItem key={userId} value={String(userId)}>
                    {employee.first_name} {employee.last_name}
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField
              label="Start Date"
              type="date"
              value={exportStartDate}
              onChange={(e) => setExportStartDate(e.target.value)}
              fullWidth
              sx={{
                "& input[type='date']:not(:focus)::-webkit-datetime-edit": {
                  color: exportEndDate ? "inherit" : "transparent",
                },
              }}
            />

            <TextField
              label="End Date"
              type="date"
              value={exportEndDate}
              onChange={(e) => setExportEndDate(e.target.value)}
              fullWidth
              sx={{
                "& input[type='date']:not(:focus)::-webkit-datetime-edit": {
                  color: exportEndDate ? "inherit" : "transparent",
                },
              }}
            />

            <TextField
              label="File Name"
              value={exportFileName}
              onChange={(e) => setExportFileName(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={() => setExportOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExportCSV}
          >
            Export CSV
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminDashboard;
