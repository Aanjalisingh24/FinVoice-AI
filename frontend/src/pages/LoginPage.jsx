import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/login", form);
      login(res.data);
      navigate("/dashboard");
    } catch (err) {
      alert("Login failed");
    }
  };

  return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
  <div className="bg-white/20 backdrop-blur-xl p-8 rounded-2xl shadow-2xl w-80">
    <h2 className="text-3xl font-extrabold text-white text-center mb-6">
      Welcome Back
    </h2>
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input
        placeholder="Email"
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="p-3 rounded-lg bg-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-pink-300"
      />
      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        className="p-3 rounded-lg bg-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-pink-300"
      />
      <button
        type="submit"
        className="bg-white text-purple-700 font-semibold py-2 rounded-lg mt-2 hover:bg-purple-100 transition duration-300"
      >
        Login
      </button>
    </form>
    <p className="text-white text-center mt-4 text-sm">
      Don’t have an account?{" "}
      <a href="/register" className="text-yellow-300 hover:underline">
        Sign up
      </a>
    </p>
  </div>
</div>

  );
}
