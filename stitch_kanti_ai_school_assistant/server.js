const path = require("path");
const cors = require("cors");
const express = require("express");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Neon PostgreSQL connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Test database connection
app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            success: true,
            message: "Database connected successfully!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database error:", error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Admission form API
app.post("/api/admissions", async (req, res) => {
    try {
        const {
            studentName,
            parentName,
            contactNumber,
            applyingGrade,
            message
        } = req.body;

        if (!studentName || !parentName || !contactNumber || !applyingGrade) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        await pool.query(
            `INSERT INTO admissions
            (student_name, parent_name, contact_number, applying_grade, message)
            VALUES ($1, $2, $3, $4, $5)`,
            [studentName, parentName, contactNumber, applyingGrade, message || null]
        );

        res.status(201).json({
            success: true,
            message: "Admission enquiry submitted successfully!"
        });
    } catch (error) {
        console.error("Admission error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to submit admission enquiry."
        });
    }
});

// Contact form API
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        await pool.query(
            `INSERT INTO contact_messages
            (name, email, phone, subject, message)
            VALUES ($1, $2, $3, $4, $5)`,
            [name, email, phone || null, subject, message]
        );

        res.status(201).json({
            success: true,
            message: "Your message has been sent successfully!"
        });
    } catch (error) {
        console.error("Contact error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to send your message."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
