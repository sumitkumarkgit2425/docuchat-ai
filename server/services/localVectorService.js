const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "..", "db", "vectors.json");

function readVectors() {
  try { return fs.existsSync(dbPath) ? JSON.parse(fs.readFileSync(dbPath, "utf8") || "[]") : []; }
  catch (error) { console.error("Unable to read local vector store:", error.message); throw new Error("Local vector storage is unavailable."); }
}

function writeVectors(vectors) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(vectors, null, 2));
}

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.length) return -1;
  let dot = 0; let magnitudeA = 0; let magnitudeB = 0;
  for (let i = 0; i < a.length; i += 1) { dot += a[i] * b[i]; magnitudeA += a[i] ** 2; magnitudeB += b[i] ** 2; }
  return magnitudeA && magnitudeB ? dot / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB)) : -1;
}

function storeLocalVectors(records) {
  const existing = readVectors().filter((vector) => !records.some((record) => record.id === vector.id));
  writeVectors([...existing, ...records]);
}

function searchLocalVectors(query, userId, documentId, topK) {
  const matches = readVectors()
    .filter((record) => record.metadata?.userId === userId && record.metadata?.documentId === documentId)
    .map((record) => ({ score: cosineSimilarity(query, record.values), text: record.metadata.text, chunkIndex: record.metadata.chunkIndex, documentId, source: "local" }))
    // Keep the top matches even when scores are low. The grounded LLM prompt
    // decides whether they contain an answer; dropping all non-positive values
    // caused false "not found" replies for valid documents.
    .filter((result) => result.score !== -1 && result.text)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
  return matches;
}

function deleteLocalVectors(userId, documentId) {
  writeVectors(readVectors().filter((record) => record.metadata?.userId !== userId || record.metadata?.documentId !== documentId));
}

module.exports = { storeLocalVectors, searchLocalVectors, deleteLocalVectors };
