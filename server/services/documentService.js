const fs = require("fs");
const path = require("path");

const dbDir = path.join(__dirname, "..", "db");
const dbPath = path.join(dbDir, "documents.json");

function readDocuments() {
  try {
    if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
    if (!fs.existsSync(dbPath)) return [];
    return JSON.parse(fs.readFileSync(dbPath, "utf8") || "[]");
  } catch (error) {
    console.error("Unable to read document database:", error.message);
    throw new Error("Document storage is temporarily unavailable.");
  }
}

function writeDocuments(documents) {
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(documents, null, 2));
}

function createDocument(document) {
  const documents = readDocuments();
  documents.push(document);
  writeDocuments(documents);
  return document;
}

function getUserDocuments(userId) { return readDocuments().filter((document) => document.userId === userId); }
function getDocumentForUser(documentId, userId) { return readDocuments().find((document) => document.id === documentId && document.userId === userId); }
function deleteDocumentForUser(documentId, userId) {
  const documents = readDocuments();
  const index = documents.findIndex((document) => document.id === documentId && document.userId === userId);
  if (index === -1) return null;
  const [document] = documents.splice(index, 1);
  writeDocuments(documents);
  return document;
}

module.exports = { createDocument, getUserDocuments, getDocumentForUser, deleteDocumentForUser };
