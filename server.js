require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || "development_secret_change_me";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }
}, { timestamps: true });

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, default: "General" },
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Blog = mongoose.model("Blog", blogSchema);

function createToken(user) {
  return jwt.sign({ id: user._id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
}

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please login first." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please login again." });
  }
}

app.get("/api/health", (req, res) => res.json({ message: "API is running" }));

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "All fields are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email is already registered." });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    res.status(201).json({ message: "Account created successfully.", token: createToken(user), user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Registration failed.", error: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    res.json({ message: "Login successful.", token: createToken(user), user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Login failed.", error: err.message });
  }
});

app.get("/api/me", auth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
});

app.get("/api/blogs", async (req, res) => {
  try {
    const { search = "", category = "" } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { content: { $regex: search, $options: "i" } }
    ];
    if (category) filter.category = category;
    const blogs = await Blog.find(filter).populate("author", "name").sort({ createdAt: -1 });
    res.json({ blogs });
  } catch (err) {
    res.status(500).json({ message: "Could not load blogs.", error: err.message });
  }
});

app.get("/api/blogs/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate("author", "name");
    if (!blog) return res.status(404).json({ message: "Blog not found." });
    res.json({ blog });
  } catch {
    res.status(400).json({ message: "Invalid blog ID." });
  }
});

app.post("/api/blogs", auth, async (req, res) => {
  try {
    const { title, category, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: "Title and content are required." });
    const blog = await Blog.create({ title, category: category || "General", content, author: req.user.id });
    res.status(201).json({ message: "Blog published.", blog });
  } catch (err) {
    res.status(500).json({ message: "Could not create blog.", error: err.message });
  }
});

app.put("/api/blogs/:id", auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found." });
    if (String(blog.author) !== req.user.id) return res.status(403).json({ message: "You can edit only your own blogs." });
    blog.title = req.body.title || blog.title;
    blog.category = req.body.category || blog.category;
    blog.content = req.body.content || blog.content;
    await blog.save();
    res.json({ message: "Blog updated.", blog });
  } catch {
    res.status(400).json({ message: "Could not update blog." });
  }
});

app.delete("/api/blogs/:id", auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found." });
    if (String(blog.author) !== req.user.id) return res.status(403).json({ message: "You can delete only your own blogs." });
    await blog.deleteOne();
    res.json({ message: "Blog deleted." });
  } catch {
    res.status(400).json({ message: "Could not delete blog." });
  }
});

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/codomax_blog")
  .then(() => {
    console.log("MongoDB connected successfully.");
    app.listen(PORT, () => console.log(`Application running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("MongoDB connection failed:", err.message);
    console.error("Start MongoDB or update MONGODB_URI in your .env file.");
    process.exit(1);
  });
