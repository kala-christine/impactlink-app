const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/* =======================
   MONGODB CONNECTION
======================= */
mongoose.connect(
  "mongodb+srv://kalundachristine2006_db_user:1234@cluster0.pl7odch.mongodb.net/impactlink?retryWrites=true&w=majority"
)
.then(() => console.log("MongoDB connected successfully"))
.catch(err => console.log("MongoDB error:", err));

/* =======================
   MODELS
======================= */

const childSchema = new mongoose.Schema({
  name: String,
  age: Number,
  school: String,
  fee: Number,
  supported: { type: Boolean, default: false }
});

const Child = mongoose.model("Child", childSchema);

const userSchema = new mongoose.Schema({
  username: String,
  password: String
});

const User = mongoose.model("User", userSchema);

/* =======================
   AUTH
======================= */

// REGISTER
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  const user = new User({ username, password: hashed });

  await user.save();

  res.json({ message: "User registered successfully" });
});

// LOGIN
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (!user) return res.json({ message: "User not found" });

  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.json({ message: "Wrong password" });

  const token = jwt.sign({ id: user._id }, "secretkey");

  res.json({ message: "Login successful", token });
});

/* =======================
   MIDDLEWARE
======================= */

function verifyToken(req, res, next) {
  const token = req.headers["authorization"];

  if (!token) return res.json({ message: "No token provided" });

  try {
    jwt.verify(token.split(" ")[1], "secretkey");
    next();
  } catch {
    res.json({ message: "Invalid token" });
  }
}

/* =======================
   CHILD ROUTES
======================= */

app.get("/api/children", verifyToken, async (req, res) => {
  const children = await Child.find();
  res.json(children);
});

app.post("/api/children", verifyToken, async (req, res) => {
  const child = new Child(req.body);
  await child.save();
  res.json({ message: "Child added successfully" });
});

app.delete("/api/children/:id", verifyToken, async (req, res) => {
  await Child.findByIdAndDelete(req.params.id);
  res.json({ message: "Child deleted successfully" });
});

app.put("/api/children/:id/toggle", verifyToken, async (req, res) => {
  const child = await Child.findById(req.params.id);
  child.supported = !child.supported;
  await child.save();
  res.json({ message: "Status updated" });
});

/* =======================
   SERVER START
======================= */

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});