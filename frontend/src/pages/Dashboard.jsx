import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import VoiceBankAssistant from "../component/VoiceBankAssistant";


export default function Dashboard() {
  const { token,  user, logout } = useContext(AuthContext);
  const [accounts, setAccounts] = useState([]);


  useEffect(() => {
    const fetchData = async () => {
      const res = await axios.get("http://localhost:5000/api/accounts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAccounts(res.data);
    };
    fetchData();
  }, [token]);


  return (
   <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex flex-col items-center p-6">
  <div className="w-full max-w-3xl bg-white/70 backdrop-blur-lg shadow-2xl rounded-2xl p-8 mt-10">
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-extrabold text-gray-800">
  Welcome, {user ? user.name : "Loading..."}
</h1>

      <button
        onClick={logout}
        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow transition duration-300"
      >
        Logout
      </button>
    </div>

    <h2 className="text-2xl font-semibold text-gray-700 mb-4">
      Your Accounts
    </h2>

    {accounts.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {accounts.map((acc) => (
          <div
            key={acc._id || acc.accountNumber}
            className="bg-white shadow-md rounded-xl p-4 border border-gray-100 hover:shadow-lg transition duration-300"
          >
            <p className="text-gray-600 text-sm">Account Number</p>
            <p className="text-lg font-bold text-gray-800">{acc.accountNumber}</p>
            <p className="mt-2 text-gray-600 text-sm">Balance</p>
            <p className="text-2xl font-semibold text-green-600">
              ₹{acc.balance}
            </p>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-gray-600 mt-2">No accounts found.</p>
    )}


    <div className="mt-10 border-t border-gray-300 pt-6">
      <h3 className="text-xl font-bold text-gray-700 mb-4">
        FinVoice
      </h3>
      <div className="bg-white/60 backdrop-blur-md p-4 rounded-xl shadow-inner">
        <VoiceBankAssistant setAccounts={setAccounts} token={token} user={user}  />
      </div>
    </div>
  </div>
</div>

  );
}
