import { useState } from "react";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    })

      .then(res => res.json())
      .then(data => {
        console.log("LOGIN RESPONSE:", data);
        if (data.success) {
          localStorage.setItem("user_id",data.user_id);
          localStorage.setItem("role", data.role);

          if (data.role === "admin") {
            window.location.href = "/admin";
          }else {
            window.location.href = "/employee"
          }
        } else {
          alert("Invalid login");
        }
      })
      .catch(err => {
        console.error(err);
        alert("Server error");
      });
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Stop Drop Receipt</h1>

      <input 
        placeholder="Username" 
        value={username}
        onChange={(e) => setUsername(e.target.value)}     
        />
        <br /><br />
      <input 
      type="password" 
      placeholder="Password" 
      value={password}
      onChange={(e) => setPassword(e.target.value)}   
      />
      <br /><br />

      <div style={{marginTop: "20px"}}>
      <button onClick={handleLogin}>Login</button>

      <br /><br />
      <button onClick={() => {
        fetch("http://localhost:5000")
        .then(res => res.text())
        .then(data => alert(data));
      }}>
        Test Backend
      </button>
      </div>
    </div>
  );
}

export default Login;