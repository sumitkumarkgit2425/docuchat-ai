const multer = require("multer");
const path = require("path");
const { randomUUID } = require("crypto");
const fs = require("fs");

const uploadDirectory = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDirectory)) fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDirectory);
    },

    filename: function (req, file, cb) {
        // Avoid overwriting a previously uploaded file with the same name.
        cb(null, `${randomUUID()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        const isPdf = file.mimetype === "application/pdf" && path.extname(file.originalname).toLowerCase() === ".pdf";
        if (!isPdf) {
            const error = new Error("Only PDF files are allowed.");
            error.status = 400;
            return cb(error);
        }
        cb(null, true);
    },
});

module.exports = upload;
