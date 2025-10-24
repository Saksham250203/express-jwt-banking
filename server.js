const express = require("express");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");

const app = express();
app.use(bodyParser.json());

// Secret key for signing JWT
const SECRET_KEY = "supersecretkey123";

// Dummy user data
const users = {
  user1: {
    password: "password123",
    balance: 1000
  }
};

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users[username];

  if (!user || user.password !== password) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
  res.json({ token });
});

function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(403).json({ message: "Token missing" });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = decoded.username;
    next();
  });
}

app.get("/balance", verifyToken, (req, res) => {
  const user = users[req.user];
  res.json({ balance: user.balance });
});

app.post("/deposit", verifyToken, (req, res) => {
  const { amount } = req.body;
  const user = users[req.user];

  user.balance += amount;
  res.json({
    message: `Deposited $${amount}`,
    newBalance: user.balance
  });
});

app.post("/withdraw", verifyToken, (req, res) => {
  const { amount } = req.body;
  const user = users[req.user];

  if (amount > user.balance) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  user.balance -= amount;
  res.json({
    message: `Withdrew $${amount}`,
    newBalance: user.balance
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
