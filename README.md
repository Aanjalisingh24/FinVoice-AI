#  FinVoice — AI Voice Banking Assistant  
AI-powered voice banking system built for the Hackathon 2025.  
Perform banking operations using your **voice**, including checking balance, transferring money, viewing transactions, and more.

---

##  Features

###  Voice Interaction
- Speak naturally using a microphone
- Browser converts speech → text (Web Speech API)
- Assistant replies through speech synthesis (Text-to-speech)

###  Core Banking Operations
- Check account balance
- Transfer funds securely
- OTP-based transfer verification
- View transaction history
- Check loan interest rate
- Check credit limit

###  Security
- JWT authentication
- Password hashing using bcrypt
- OTP generation & verification (NodeMailer + Gmail SMTP)
- Secure API communication

###  AI / Automation
- Speech-to-text (Web Speech API)
- Intent detection via rule-based NLP
- Automated OTP email workflow
- Conversational, human-like responses

---

##  System Architecture

```
[User Voice]
      ↓
[Web Speech API → SpeechRecognition]
      ↓
[React: VoiceBankAssistant Component]
      ↓
[Intent Parser → Match: balance / transfer / loan-info]
      ↓
[Node/Express Backend]
      ↓
[MongoDB Database (Users, Accounts, Transactions)]
      ↓
[NodeMailer → OTP Emails]
      ↑
[SpeechSynthesis → Assistant Voice Replies]
```

---

##  Tech Stack

### Frontend
- React.js
- Tailwind CSS  
- Web Speech API (SpeechRecognition + SpeechSynthesis)

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT + bcrypt
- NodeMailer (Gmail SMTP)

### Tools
- Postman
- VSCode
- dotenv
- Git / GitHub

---

##  Project Structure

```
FinVoice-AI/
│── backend/
│   ├── config/db.js
│   ├── middleware/authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Account.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── accountRoutes.js
│   │   └── transactionRoutes.js
│   ├── server.js
│   └── .env.example
│
│── frontend/
│   ├── src/
│   │   ├── components/VoiceBankAssistant.jsx
│   │   ├── context/AuthContext.js
│   │   └── pages/
│   └── public/
│
└── README.md
```

---

##  Installation Guide

### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/FinVoice-AI.git
cd FinVoice-AI
```

---

##  Backend Setup

### Install dependencies
```bash
cd backend
npm install
```

### Add `.env`
Create a file `/backend/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=1d

MONGO_URI=mongodb://localhost:27017/finvoice_ai

EMAIL_SERVICE=gmail
EMAIL_USER=your_email_here
EMAIL_PASS=your_email_password_or_app_password

OTP_EXPIRY_MINUTES=5
```

### Start backend
```bash
npm start
```

---

## 🎨 Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

##  OTP Workflow

1. User says: *"Transfer 500 to Rahul"*  
2. System asks for confirmation → *"Should I proceed?"*  
3. User says **yes**  
4. Backend sends OTP email  
5. User speaks or enters OTP  
6. Backend verifies and completes transfer  
7. Transaction stored in DB

---

##  Security Highlights
- JWT tokens (1-hour expiry)
- Bcrypt password hashing
- OTP stored only in memory
- CORS protection
- HTTPS recommended in production

---

##  API Endpoints Overview

### Auth
- POST `/api/register`
- POST `/api/login`

### Accounts
- GET `/api/accounts`
- GET `/api/accounts/search?name=`
- POST `/api/transfer`

### OTP
- POST `/api/send-otp`
- POST `/api/verify-otp`

### Loan / Credit
- GET `/api/loan-info`
- GET `/api/credit-limit`

---

##  Demo (Add Link)
📍 Add video demo link here  
```
https://drive.google.com/file/d/1uvNVV0MhVDvLQ5r11wQGqBiY3s47UGrb/view?usp=sharing
```

```

##  Future Improvements
- OpenAI/LLM-powered natural language understanding  
- Multi-language voice support  
- Face recognition login  
- Real bank API integration  
- PWA support + offline mode

---
