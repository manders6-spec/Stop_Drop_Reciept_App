import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
  TableSortLabel,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import API_URL from "../config/api";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";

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
  const [exportOpen, setExportOpen] = useState(false);
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [exportFileName, setExportFileName] = useState("my_receipts");

  const navigate = useNavigate();

  const handleSessionExpired = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("role");
    localStorage.removeItem("business_id");
    localStorage.removeItem("first_name");

    setViewReceipt(null);

    alert(
      "Your account is no longer authorized. Please contact your administrator.",
    );

    navigate("/");
  };

  const user_id = Number(localStorage.getItem("user_id"));
  const firstName = localStorage.getItem("first_name");

  const loadReceipts = () => {
    fetch(`${API_URL}/receipts/${user_id}`, {
      credentials: "include",
    })
      .then((res) => {
        if (res.status === 403 || res.status === 401) {
          handleSessionExpired();
          return null;
        }

        if (!res.ok) {
          throw new Error("Could not load receipts");
        }

        return res.json();
      })
      .then((data) => {
        if (data) {
          setReceipts(data);
        }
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
        credentials: "include",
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
      credentials: "include",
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
        credentials: "include",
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
      credentials: "include",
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
              receipt.id === editingReceipt.id
                ? {
                    ...receipt,
                    ...data.receipt,
                    last_edited_by_name: localStorage.getItem("first_name"),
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

    const headers = ["Date", "Company", "Amount", "Category", "Description"];

    const rows = exportReceipts.map((receipt) => [
      new Date(receipt.date_of_sale).toLocaleDateString("en-US"),
      receipt.company,
      Number(receipt.total_amount).toFixed(2),
      receipt.category,
      receipt.description || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const csvFile = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(csvFile);
    const link = document.createElement("a");

    link.href = url;

    const fileName = exportFileName.trim() || "my_receipts";

    link.download = fileName.toLowerCase().endsWith(".csv")
      ? fileName
      : `${fileName}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    setExportOpen(false);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      localStorage.removeItem("user_id");
      localStorage.removeItem("role");
      localStorage.removeItem("business_id");
      localStorage.removeItem("first_name");

      navigate("/");
    } catch (err) {
      console.error("LOGOUT ERROR:", err);
      alert("Could not log out. Please try again.");
    }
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
  const totalReceipts = receipts.length;

  const totalSubmitted = receipts.reduce(
    (total, receipt) => total + Number(receipt.total_amount || 0),
    0,
  );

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
      }}
    >
      {/* Dashboard header */}
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: "1px solid",
          borderColor: "#e5e7eb",
        }}
      >
        <Toolbar
          sx={{
            maxWidth: 1200,
            width: "100%",
            mx: "auto",
            py: 1,
            boxSizing: "border-box",
          }}
        >
          <Box
            component="img"
            src="/logo.png"
            alt="Stop Drop Receipt"
            sx={{
              height: 120,
              width: "auto",
              maxWidth: "65%",
              objectFit: "contain",
            }}
          />

          <Box sx={{ flexGrow: 1 }} />

          <Button variant="outlined" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Dashboard content */}
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
            mb: 4,
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight={700} sx={{ color: "#263238" }}>
              {firstName ? `${firstName}'s Dashboard` : "My Dashboard"}
            </Typography>

            <Box
              sx={{
                width: 220,
                height: 3,
                backgroundColor: "primary.main",
                borderRadius: 2,
                mt: 1,
              }}
            />

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Manage and track your submitted receipts.
            </Typography>
          </Box>

          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<CloudUploadIcon />}
              onClick={() => setUploadOpen(true)}
            >
              Upload Receipt
            </Button>

            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={() => setExportOpen(true)}
            >
              Export CSV
            </Button>
          </Stack>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
            },
            gap: 3,
            mb: 4,
          }}
        >
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography color="text.secondary" variant="subtitle2">
                Total Receipts
              </Typography>

              <ReceiptLongIcon sx={{ color: "primary.main", fontSize: 30 }} />
            </Box>

            <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
              {totalReceipts}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography color="text.secondary" variant="subtitle2">
                Total Submitted
              </Typography>

              <PaidOutlinedIcon sx={{ color: "primary.main", fontSize: 30 }} />
            </Box>

            <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
              {totalSubmitted.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </Typography>
          </Paper>
        </Box>

        <Paper
          elevation={0}
          sx={{
            mt: 4,
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            border: "1px solid #e5e7eb",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "stretch", md: "center" },
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
              mb: 3,
            }}
          >
            <Typography variant="h4" component="h2" sx={{ mb: 3 }}>
              My Receipts
            </Typography>

            <TextField
              label="Search Receipts"
              placeholder="Search receipts..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setEmployeePages({});
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: { xs: "100%", sm: 350 },
              }}
            />
          </Box>

          {sortedReceipts.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 5 }}>
              <ReceiptLongIcon
                sx={{
                  fontSize: 45,
                  color: "text.disabled",
                  mb: 1,
                }}
              />

              <Typography variant="h6" fontWeight={600}>
                {search ? "No matching receipts" : "No receipts yet"}
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {search
                  ? "Try searching with a different keyword."
                  : "Upload your first receipt to get started."}
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell
                      onClick={() => handleSort("date_of_sale")}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableSortLabel
                        active={sort === "date_of_sale"}
                        direction={
                          sort === "date_of_sale" ? sortDirection : "asc"
                        }
                        onClick={() => handleSort("date_of_sale")}
                      >
                        <strong>Date</strong>
                      </TableSortLabel>
                    </TableCell>

                    <TableCell
                      onClick={() => handleSort("company")}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableSortLabel
                        active={sort === "company"}
                        direction={sort === "company" ? sortDirection : "asc"}
                        onClick={() => handleSort("company")}
                      >
                        <strong>Company</strong>
                      </TableSortLabel>
                    </TableCell>

                    <TableCell
                      onClick={() => handleSort("total_amount")}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableSortLabel
                        active={sort === "amount"}
                        direction={sort === "amount" ? sortDirection : "asc"}
                        onClick={() => handleSort("amount")}
                      >
                        <strong>Amount</strong>
                      </TableSortLabel>
                    </TableCell>

                    <TableCell
                      onClick={() => handleSort("category")}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableSortLabel
                        active={sort === "category"}
                        direction={sort === "category" ? sortDirection : "asc"}
                        onClick={() => handleSort("category")}
                      >
                        <strong>Category</strong>
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <strong>Description</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Last Edited By</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Actions</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedReceipts.map((receipt) => (
                    <TableRow
                      key={receipt.id}
                      hover
                      sx={{
                        "&:last-child td": {
                          borderBottom: 0,
                        },
                      }}
                    >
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
                      <TableCell>{receipt.description || "—"}</TableCell>
                      <TableCell>
                        {receipt.last_edited_by_name ? (
                          <>
                            <Typography variant="body2">
                              {receipt.last_edited_by_name}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {receipt.last_edited_at
                                ? new Date(
                                    receipt.last_edited_at,
                                  ).toLocaleString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })
                                : ""}
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Not edited
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="View Receipt">
                            <IconButton
                              color="primary"
                              size="small"
                              onClick={async () => {
                                try {
                                  const response = await fetch(
                                    `${API_URL}/receipts/${user_id}`,
                                    {
                                      credentials: "include",
                                    },
                                  );

                                  if (
                                    response.status === 403 ||
                                    response.status === 401
                                  ) {
                                    handleSessionExpired();
                                    return;
                                  }

                                  if (!response.ok) {
                                    throw new Error("Could not verify session");
                                  }

                                  setViewReceipt(receipt);
                                } catch (err) {
                                  console.error("VIEW RECEIPT ERROR:", err);
                                  alert(
                                    "Could not open receipt. Please try again.",
                                  );
                                }
                              }}
                            >
                              <VisibilityOutlinedIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Receipt">
                            <IconButton
                              color="primary"
                              size="small"
                              onClick={() => handleEditClick(receipt)}
                            >
                              <EditOutlinedIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete Receipt">
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => handleDelete(receipt.id)}
                            >
                              <DeleteOutlineIcon />
                            </IconButton>
                          </Tooltip>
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
        </Paper>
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
      {/* Employee CSV export dialog */}
      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Export My Receipts</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Start Date"
              type="date"
              value={exportStartDate}
              onChange={(e) => setExportStartDate(e.target.value)}
              fullWidth
              sx={{
                "& input[type='date']:not(:focus)::-webkit-datetime-edit": {
                  color: exportStartDate ? "inherit" : "transparent",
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

export default EmployeeDashboard;
