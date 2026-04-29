import { useState } from "react";

function EmployeeDashboard() {
    const [file, setFile] = useState(null);
    const [company, setCompany] = useState("");
    const [amount, setAmount] = useState("");
    const [date, setDate] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [receipts, setReceipts] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    const user_id = Number(localStorage.getItem("user_id"));
    console.log("CURRENT USER ID:", user_id);

    const loadReceipts = () => {
        fetch(`http://localhost:5000/receipts/${user_id}`)
            .then(res => res.json())
            .then(data => {
                setReceipts(data);
                setShowHistory(true);
            })
            .catch(err => console.error(err));
    };

    const handleUpload = () => {
        console.log("LOCALSTORAGE USER ID:", localStorage.getItem("user_id"));
        const formData = new FormData();

        formData.append("image", file);
        formData.append("user_id", user_id);
        formData.append("company", company);
        formData.append("total_amount", amount);
        formData.append("date_of_sale", date);
        formData.append("category", category);
        formData.append("description", description);
        
        fetch("http://localhost:5000/receipts", {
            method: "POST",
            body: formData,
        })
            .then(res => res.json())
            .then(data => {
                console.log("UPLOAD RESPONSE:", data);
                alert("Receipt uploaded!");
            })
            .catch(err => {
                console.error(err);
                alert("Upload failed");
            });
    };

    return (
     <div style={{ textAlign: "center", marginTop: "50px"}}>
       <h1>EmployeeDashboard</h1>
      
       <h2>Upload Receipt</h2>

       <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
       />
       <br /><br />

       <input
        placeholder="Company"
        onChange={(e) => setCompany(e.target.value)}
       />
       <br /> <br />

       <input
        placeholder="Amount"
        onChange={(e) => setAmount(e.target.value)}
       />
       <br /> <br />

       <input
        type="date"
        onChange={(e) => setDate(e.target.value)}
       />
       <br /> <br /> 

       <input
        placeholder="Category"
        onChange={(e) => setCategory(e.target.value)}
       />
       <br /> <br /> 

       <input
        placeholder="Description"
        onChange={(e) => setDescription(e.target.value)}
       />
       <br /> <br /> 

      <button onClick={handleUpload}>
        Upload Receipt
      </button> 
      <br /><br />
      <button onClick={loadReceipts}>
        View My Receipts
     </button>

     <br /><br />

        {showHistory && (
        <div style={{ marginTop: "30px" }}>
          <h2>My Receipts</h2>

          {receipts.length === 0 ? (
            <p>No receipts found</p>
          ) : (
            receipts.map(r => (
              <div key={r.id} style={{ marginBottom: "20px" }}>
                <a
                href={`http://localhost:5000/uploads/${r.filename}`}
                target="_blank"
                rel="noreferrer"
                >
                <img
                    src={`http://localhost:5000/uploads/${r.filename}`}
                    alt="receipt"
                    width="150"
                    style={{ cursor: "pointer" }}
                  />
                </a>

                <p><b>Company:</b> {r.company}</p>
                <p><b>Amount:</b> ${r.total_amount}</p>
                <p><b>Date:</b> {new Date(r.date_of_sale).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}</p>
                <p><b>Category:</b> {r.category}</p>
                <p><b>Description:</b> {r.description}</p>
              </div>
            ))
          )}
        </div>
      )}
     </div>
    );
}

export default EmployeeDashboard;