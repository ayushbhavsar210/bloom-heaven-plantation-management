import { useState } from "react"; 
import { useNavigate, Link } from "react-router-dom"; 
import "./Login.css";

const Login = () => {
  const [username, setUsername] = useState(""); 
  const [password, setPassword] = useState(""); 
  const [error, setError] = useState("");
  const navigate = useNavigate(); 

  const handleLogin = () => { 
    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    // Check for admin login
    if (username === "admin" && password === "admin123") { 
      localStorage.setItem("role", "admin"); 
      navigate("/dashboard"); 
    } else {
      // Check registered user credentials
      const userRegistration = localStorage.getItem("userRegistration");
      if (userRegistration) {
        const userData = JSON.parse(userRegistration);
        if (userData.username === username && userData.password === password) {
          localStorage.setItem("role", "user");
          navigate("/profile");
        } else {
          setError("Invalid username or password");
        }
      } else {
        setError("No user registered. Please register first.");
      }
    }
  }; 

  return ( 
    <div className="login-form"> 
      {error && <p className="error-message">{error}</p>}
      <input 
        type="text" 
        placeholder="Username" 
        value={username} 
        onChange={(e) => setUsername(e.target.value)} 
      /> 
      <input 
        type="password" 
        placeholder="Password" 
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
      /> 
      <button onClick={handleLogin}>Login</button> 

      <p style={{ marginTop: "20px" }}>
        Don't have an account? <Link to="/register">Register here</Link>
      </p>
    </div> 
  ); 
}; 

export default Login;