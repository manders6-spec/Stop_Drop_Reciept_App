function Login() {
  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Stop Drop Receipt</h1>

      <input placeholder="Username" /><br /><br />
      <input type="password" placeholder="Password" /><br /><br />

      <button onClick={() => window.location.href="/employee"}>Login</button>
    </div>
  );
}

export default Login;