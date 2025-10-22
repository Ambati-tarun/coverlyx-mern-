import cors from "cors";
import express from "express";
import fs from "fs";
import { createRequire } from "module"; // added import
import mongoose from "mongoose";
import multer from "multer";
// removed static pdf-parse import
import Policy from "./models/Policy.js";
import policyRoutes from "./routes/policyRoutes.js";

// Create uploads directory if it doesn't exist
if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb+srv://21f21a3252:8125415@cluster0.rubmoky.mongodb.net/", {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.error("MongoDB Connection Error:", err));

// Routes
app.use("/api/policies", policyRoutes);

// Multer setup with file filter (accept common PDF mimetypes/extensions)
const upload = multer({
    dest: "uploads/",
    fileFilter: (req, file, cb) => {
        const allowed = file.mimetype === "application/pdf" ||
            file.mimetype === "application/octet-stream" ||
            (file.originalname && file.originalname.toLowerCase().endsWith(".pdf"));
        if (allowed) cb(null, true);
        else cb(new Error("Only PDF files are allowed"));
    }
});

// PDF upload endpoint - dynamic import of pdf-parse and better error info
app.post("/upload", upload.single("file"), async(req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const dataBuffer = fs.readFileSync(req.file.path);

        // use createRequire to load pdf-parse (ensures a callable require result)
        const require = createRequire(
            import.meta.url);
        const pdfParseModule = require("pdf-parse");
        const candidateParse = (typeof pdfParseModule === "function") ?
            pdfParseModule :
            (pdfParseModule && (pdfParseModule.default || pdfParseModule.parse));
        const parseFn = (typeof candidateParse === "function") ? candidateParse : null;
        if (!parseFn || typeof parseFn !== "function") {
            throw new Error("pdf-parse did not export a parse function");
        }
        const pdfData = await parseFn(dataBuffer);
        const text = (pdfData && pdfData.text) || "";

        // Extract and clean policy number with multiple strategies
        const policyLabelPatterns = [
            /Policy\s*(?:No\.?|Number|#|ID|Code|Ref(?:erence)?)\s*[:\-]?\s*(.+)/i,
            /Policy\s*[:\-]\s*(.+)/i,
            /Policy\W+([A-Z0-9][A-Z0-9\-\s]{2,})/i
        ];

        let extractedPolicyRaw = "";
        for (const pattern of policyLabelPatterns) {
            const m = text.match(pattern);
            if (m && m[1]) {
                extractedPolicyRaw = m[1].split(/\r?\n/)[0];
                break;
            }
        }

        // Fallback: proximity search near the word "Policy"
        if (!extractedPolicyRaw) {
            const idx = text.search(/Policy/i);
            if (idx !== -1) {
                const windowStart = Math.max(0, idx - 100);
                const windowEnd = Math.min(text.length, idx + 150);
                const windowText = text.slice(windowStart, windowEnd);
                const tokenMatch = windowText.match(/\b([A-Z0-9][A-Z0-9\-]{2,})\b/);
                if (tokenMatch) extractedPolicyRaw = tokenMatch[1];
            }
        }

        let cleanPolicyNumber = (extractedPolicyRaw || "").trim()
            .replace(/\s+/g, '-')
            .replace(/[^A-Z0-9-]/gi, '');
        // Cap length to avoid accidental gigantic keys
        if (cleanPolicyNumber.length > 64) {
            cleanPolicyNumber = cleanPolicyNumber.slice(0, 64);
        }

        // Validate before creating model to avoid Mongoose validation failure
        if (!cleanPolicyNumber || !/^[A-Z0-9-]+$/i.test(cleanPolicyNumber) || cleanPolicyNumber.length < 3) {
            const debugHint = process.env.NODE_ENV === "production" ? undefined : (extractedPolicyRaw || "<not-found>");
            return res.status(400).json({
                error: "Invalid or missing policy number in PDF. Ensure it includes at least 3 alphanumeric characters.",
                hint: debugHint
            });
        }

        const upsertData = {
            customerName: (text.match(/Name:\s*(.*)/) || [])[1] || "Unknown",
            product: (text.match(/Product:\s*(.*)/) || [])[1] || "N/A",
            premium: (text.match(/Premium:\s*(.*)/) || [])[1] || "N/A",
            policyNumber: cleanPolicyNumber,
        };

        // Upsert by policyNumber to avoid duplicate key errors
        const policy = await Policy.findOneAndUpdate({ policyNumber: cleanPolicyNumber }, { $set: upsertData }, { new: true, upsert: true });

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json({ message: "File processed successfully", policy });
    } catch (error) {
        console.error("Error processing file:", error);
        if (req.file && fs.existsSync(req.file.path)) {
            try { fs.unlinkSync(req.file.path); } catch {}
        }
        // expose error.message in non-production to help debugging
        const msg = process.env.NODE_ENV === "production" ? "Failed to process file" : (error.message || String(error));
        res.status(500).json({ error: msg });
    }
});

// Error handling middleware should be last
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: err.message || "Something went wrong!" });
});

// Add this after your middleware setup
app.get('/test', (req, res) => {
    res.json({ message: 'Server is working' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));