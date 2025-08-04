const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const bodyParser = require("body-parser");
const path = require("path");
const session = require("express-session");
require("dotenv").config();

const app = express();
const PORT = 5000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: false, // ✅ improved session handling
    cookie: { secure: false } // (Set true if using HTTPS)
}));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error("❌ DB Connection Error:", err));

// User Schema
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    username: String,
    password: String,
    dob: Date
});
const User = mongoose.model("User", userSchema);

// Task Schema
const taskSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    task: String,
    completed: { type: Boolean, default: false }
});
const Task = mongoose.model("Task", taskSchema);

// ================= ROUTES =================

// ✅ Signup
app.post("/signup", async (req, res) => {
    try {
        const { name, email, username, password, dob } = req.body;
        const existingUser = await User.findOne({ username });
        if (existingUser) return res.status(400).send("Username already taken");

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, username, password: hashedPassword, dob });
        await newUser.save();
        res.redirect("/index.html");
    } catch (error) {
        console.error("❌ Signup Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// ✅ Login
app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });

        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user._id;
            res.redirect("/todo.html");
        } else {
            res.status(401).send("❌ Invalid credentials");
        }
    } catch (error) {
        console.error("❌ Login Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// ✅ Logout
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/index.html");
    });
});

// ✅ Add Task
app.post("/add-task", async (req, res) => {
    if (!req.session.userId) return res.redirect("/index.html");

    try {
        const newTask = new Task({ userId: req.session.userId, task: req.body.task });
        await newTask.save();
        res.redirect("/todo.html");
    } catch (error) {
        console.error("❌ Add Task Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// ✅ Update Task
app.post("/update-task/:id", async (req, res) => {
    try {
        const { completed, task } = req.body;
        await Task.findByIdAndUpdate(req.params.id, { completed, task });
        res.sendStatus(200);
    } catch (error) {
        console.error("❌ Update Task Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// ✅ Delete Task (fixed)
app.delete("/delete-task/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);
        if (result) {
            res.status(200).send("Task deleted successfully");
        } else {
            res.status(404).send("Task not found");
        }
    } catch (error) {
        console.error("❌ Delete Task Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// ✅ Get tasks for logged-in user
app.get("/get-tasks", async (req, res) => {
    try {
        if (!req.session.userId) return res.json([]);
        const tasks = await Task.find({ userId: req.session.userId });
        res.json(tasks);
    } catch (error) {
        console.error("❌ Get Tasks Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// ✅ Admin: Get all registered users
app.get("/users", async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        console.error("❌ Get Users Error:", error);
        res.status(500).send("Internal Server Error");
    }
});

// Start Server
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
