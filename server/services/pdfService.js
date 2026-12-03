const fs = require("fs");
const { PDFParse } = require("pdf-parse");


const extractTextFromPDF = async (filePath) => {

    const buffer = fs.readFileSync(filePath);
    if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
        const error = new Error("The uploaded file is not a valid PDF.");
        error.status = 400;
        throw error;
    }

    const parser = new PDFParse({
        data: buffer
    });

    try {
        const result = await parser.getText();
        return result.text.replace(/\s+/g, " ").trim();
    } finally {
        await parser.destroy();
    }

};


module.exports = extractTextFromPDF;
