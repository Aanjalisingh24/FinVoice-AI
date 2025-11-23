import React, { useState, useRef } from "react";

const VoiceBankAssistant = ({ setAccounts, token }) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [pendingTransfer, setPendingTransfer] = useState(null);
  const [awaitingOTP, setAwaitingOTP] = useState(false);
  const recognitionRef = useRef(null);

  const API_BASE = "http://localhost:5000/api";

  const speak = (text) => {
    if (!text) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;
    synth.speak(utterance);
  };

  const interpretCommand = async (text) => {
    const lower = text.toLowerCase().trim();
    let reply = "";

    if (!token) {
      reply = "You are not logged in. Please log in first.";
      setResponse(reply);
      speak(reply);
      return;
    }

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    try {
      if (pendingTransfer && !awaitingOTP) {
        if (lower.includes("yes")) {
          const otpRes = await fetch(`${API_BASE}/send-otp`, {
            method: "POST",
            headers,
          });
          const otpData = await otpRes.json();

          if (otpData.success) {
            reply = "I’ve sent an OTP to your registered email. Please say or type the OTP to continue.";
            setAwaitingOTP(true);
          } else {
            reply = "I couldn’t send the OTP. Please try again.";
            setPendingTransfer(null);
          }

          setResponse(reply);
          speak(reply);
          return;
        }

        if (lower.includes("no")) {
          reply = "Okay, I’ve cancelled the transfer.";
          setPendingTransfer(null);
          setResponse(reply);
          speak(reply);
          return;
        }

        reply = "Please say 'yes' or 'no' to confirm the transfer.";
        setResponse(reply);
        speak(reply);
        return;
      }


      if (awaitingOTP) {
        const otpMatch = lower.match(/\b\d{4,6}\b/);
        if (!otpMatch) {
          reply = "Please say or type a 6-digit OTP number.";
          setResponse(reply);
          speak(reply);
          return;
        }

        const otp = otpMatch[0];
        await handleOtpSubmit(otp);
        return;
      }

      if (lower.includes("balance")) {
        const res = await fetch(`${API_BASE}/accounts`, { headers });
        const data = await res.json();
        if (!data.length) reply = "I couldn’t find any account linked to your profile.";
        else reply = `Your account balance is ₹${data[0].balance}.`;
        setResponse(reply);
        speak(reply);
        return;
      }

      if (lower.includes("transfer") || lower.includes("send")) {
        const match = lower.match(/(transfer|send) (\d+) to (.+)/i);
        if (!match) {
          reply = "Please specify the amount and recipient (for example: transfer 500 to John).";
          setResponse(reply);
          speak(reply);
          return;
        }

        const amount = parseInt(match[2]);
        const toName = match[3].trim();

        reply = `You’re about to transfer ₹${amount} to ${toName}. Should I proceed? (yes or no)`;
        setPendingTransfer({ amount, toName });
        setResponse(reply);
        speak(reply);
        return;
      }

      if (lower.includes("transaction") || lower.includes("history")) {
        const myAccounts = await fetch(`${API_BASE}/accounts`, { headers }).then((r) => r.json());
        const res = await fetch(`${API_BASE}/transactions`, { headers });
        const txns = await res.json();

        if (!txns.length) {
          reply = "You don’t have any transactions yet.";
        } else {
          const lastTxns = txns.slice(-3).reverse();

          reply = "Here are your latest transactions:\n\n";

          lastTxns.forEach((txn, i) => {
            reply += `${i + 1}.\n`;
            reply += `   Amount: ₹${txn.amount}\n`;
            reply += `   From: ${txn.fromAccount}\n`;
            reply += `   To: ${txn.toAccount}\n\n`;
          });
        }

        setResponse(reply);
        speak(reply);
        return;
      }


      if (
        lower.includes("loan interest") ||
        lower.includes("interest rate") ||
        lower.includes("loan rate") ||
        lower.includes("loan")

      ) {
        const res = await fetch(`${API_BASE}/loan-info`, { headers });
        const data = await res.json();

        const rate = data.interestRate ?? null;

        if (!rate) {
          reply = "I could not find your loan interest rate.";
        } else {
          reply = `Your loan interest rate is ${rate} percent.`;
        }

        setResponse(reply);
        speak(reply);
        return;
      }

      if (
        lower.includes("credit limit") ||
        lower.includes("my limit") ||
        lower.includes("credit") && lower.includes("limit")
      ) {
        const res = await fetch(`${API_BASE}/credit-limit`, { headers });
        const data = await res.json();

        const limit = data.creditLimit ?? null;

        if (!limit) {
          reply = "I could not find your credit limit.";
        } else {
          reply = `Your credit limit is ₹${limit}.`;
        }

        setResponse(reply);
        speak(reply);
        return;
      }

      reply = "Sorry, I didn’t get that. Try saying: check balance, transfer money, view transactions, loan interest, or check credit limit.";
      setResponse(reply);
      speak(reply);
    } catch (err) {
      console.error("Voice assistant error:", err);
      reply = "Sorry, something went wrong.";
      setResponse(reply);
      speak(reply);
    }
  };

  const handleOtpSubmit = async (manualOtp = null) => {
    const otp = manualOtp || document.getElementById("otpInput")?.value?.trim();
    if (!otp) {
      const msg = "Please enter the six digit OTP.";
      speak(msg);
      setResponse(msg);
      return;
    }

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    try {
      const verifyRes = await fetch(`${API_BASE}/verify-otp`, {
        method: "POST",
        headers,
        body: JSON.stringify({ otp }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyData.valid) {
        const msg = "Invalid or expired OTP. Please try again.";
        speak(msg);
        setResponse(msg);
        return;
      }

      const { amount, toName } = pendingTransfer;
      setAwaitingOTP(false);
      setPendingTransfer(null);

      const myAccounts = await fetch(`${API_BASE}/accounts`, { headers }).then((r) => r.json());
      const toAccounts = await fetch(`${API_BASE}/accounts/search?name=${encodeURIComponent(toName)}`, { headers }).then((r) => (r.ok ? r.json() : []));

      if (!toAccounts.length) {
        const msg = `I couldn’t find ${toName}'s account.`;
        speak(msg);
        setResponse(msg);
        return;
      }

      const recipient = toAccounts[0];
      const res = await fetch(`${API_BASE}/transfer`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          fromAccount: myAccounts[0].accountNumber,
          toAccount: recipient.accountNumber,
          amount,
        }),
      });

      const data = await res.json();
      const msg = data.message || `₹${amount} transferred successfully to ${toName}.`;

      if (setAccounts) {
        const updated = await fetch(`${API_BASE}/accounts`, { headers }).then((r) => r.json());
        setAccounts(updated);
      }

      speak(msg);
      setResponse(msg);
    } catch (err) {
      console.error("OTP submission failed:", err);
      const msg = "Something went wrong during OTP verification.";
      speak(msg);
      setResponse(msg);
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Speech recognition not supported!");

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.lang = "en-IN";
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;

    recognitionRef.current.onresult = (event) => {
      const text = event.results[event.resultIndex][0].transcript;
      setTranscript(text);
      interpretCommand(text);
    };

    recognitionRef.current.onspeechend = () => {
      recognitionRef.current.stop();
      setListening(false);
    };

    recognitionRef.current.onend = () => {
      setListening(false);
    };

    recognitionRef.current.start();
    setListening(true);
  };

  const stopListening = () => {
    setListening(false);
    recognitionRef.current?.stop();
  };


  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white/60 backdrop-blur-md rounded-2xl shadow-xl w-[350px] border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800">Voice Banking Assistant</h2>

      {!listening ? (
        <button
          onClick={startListening}
          className="bg-green-500 text-white px-6 py-2 rounded-full shadow-md hover:scale-105 transition"
        >
          Start Listening 🎙️
        </button>
      ) : (
        <button
          onClick={stopListening}
          className="bg-red-500 text-white px-6 py-2 rounded-full shadow-md hover:scale-105 transition"
        >
          Stop Listening 🛑
        </button>
      )}

      {transcript && (
        <div className="w-full p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-700 text-sm">
            <strong className="text-blue-600">You said:</strong> {transcript}
          </p>
        </div>
      )}

      {response && (
        <div className="w-full mt-2 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
          <h3 className="text-sm font-semibold text-indigo-700">Assistant:</h3>
          <p className="text-gray-800 mt-1 leading-relaxed whitespace-pre-line">{response}</p>
        </div>
      )}

      {awaitingOTP && (
        <div className="w-full p-4 bg-yellow-50 rounded-lg border border-yellow-200 mt-3">
          <h3 className="text-sm font-semibold text-yellow-700 mb-2">
            Enter OTP:
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              id="otpInput"
              maxLength="6"
              placeholder="Enter 6-digit OTP"
              className="flex-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleOtpSubmit();
              }}
            />
            <button
              onClick={() => handleOtpSubmit()}
              className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 transition"
            >
              Submit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceBankAssistant;
