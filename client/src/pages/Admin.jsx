import { useEffect, useState } from "react";

function AdminDashboard() {
  const [receipts, setReceipts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/receipts")
      .then((res) => res.json())
      .then((data) => setReceipts(data))
      .catch((err) => console.error(err));
  }, []);

  const grouped = receipts.reduce((acc, r) => {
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

  return (
    <div style={{ padding: "20px" }}>
      <h1>Admin Dashboard</h1>

      {Object.keys(grouped).map((userId) => (
        <div
          key={userId}
          style={{
            marginBottom: "40px",
            textAlign: "center",
          }}
        >
          <h2>{grouped[userId].name}</h2>

          {grouped[userId].items.map((r) => (
            <div
              key={r.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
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

              <span>
                {r.company} {"  /  "} ${r.total_amount} {"  /  "} {"    "}
                {new Date(r.date_of_sale).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default AdminDashboard;
