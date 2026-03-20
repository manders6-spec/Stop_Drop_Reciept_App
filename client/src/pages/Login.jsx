function Login() {
  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Stop Drop Receipt</h1>

      <input placeholder="Username" /><br /><br />
      <input type="password" placeholder="Password" /><br /><br />

      <div style={{marginTop: "20px"}}>
      <button onClick={() => window.location.href="/employee"}>Login</button>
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