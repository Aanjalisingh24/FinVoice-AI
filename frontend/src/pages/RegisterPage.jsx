import React, { useState } from "react";

function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", pin: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.pin.length !== 4 || isNaN(form.pin)) {
      alert("PIN must be exactly 4 digits (numbers only).");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password.trim(),
          pin: form.pin.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(" Registration successful! Please log in.");
        window.location.href = "/";
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">
      <div className="bg-white/20 backdrop-blur-xl p-8 rounded-2xl shadow-2xl w-80">
        <h2 className="text-3xl font-extrabold text-white text-center mb-6">
          Create Account
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            placeholder="Full Name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="p-3 rounded-lg bg-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-pink-300"
            required
          />
          <input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="p-3 rounded-lg bg-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-pink-300"
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="p-3 rounded-lg bg-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-pink-300"
            required
          />
          <button
            type="submit"
            className="bg-white text-purple-700 font-semibold py-2 rounded-lg mt-2 hover:bg-purple-100 transition duration-300"
          >
            Register
          </button>
        </form>

        <p className="text-white text-center mt-4 text-sm">
          Already have an account?{" "}
          <a href="/" className="text-yellow-300 hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
