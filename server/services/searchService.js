const { Pinecone } = require("@pinecone-database/pinecone");
const { searchLocalVectors } = require("./localVectorService");

function getIndex() {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_NAME) {
    const error = new Error("Vector database is not configured.");
    error.status = 503;
    throw error;
  }
  return new Pinecone({ apiKey: process.env.PINECONE_API_KEY }).index(process.env.PINECONE_INDEX_NAME);
}

function mergeMatches(remoteMatches, localMatches, topK) {
  const bestByChunk = new Map();
  for (const match of [...remoteMatches, ...localMatches]) {
    const key = `${match.documentId}:${match.chunkIndex}`;
    const existing = bestByChunk.get(key);
    if (!existing || match.score > existing.score) bestByChunk.set(key, match);
  }
  return [...bestByChunk.values()].sort((a, b) => b.score - a.score).slice(0, topK);
}

async function searchVectors(queryEmbedding, userId, documentId, topK = 8) {
  try {
    console.log("Searching Pinecone...");

    const response = await getIndex().query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
      filter: { userId: { $eq: userId }, documentId: { $eq: documentId } },
    });

    const remoteMatches = (response.matches || []).map((match) => ({
      score: match.score,
      text: typeof match.metadata?.text === "string" ? match.metadata.text : "",
      chunkIndex: match.metadata.chunkIndex,
      documentId: match.metadata.documentId,
      source: "pinecone",
    })).filter((match) => match.text);
    const localMatches = searchLocalVectors(queryEmbedding, userId, documentId, topK);
    const matches = mergeMatches(remoteMatches, localMatches, topK);
    console.log(`[RAG chat] Pinecone chunks: ${remoteMatches.length}; local chunks: ${localMatches.length}; merged chunks: ${matches.length}`);
    return matches;

  } catch (error) {
    console.warn("Pinecone search unavailable; using the local vector store:", error.message);
    return searchLocalVectors(queryEmbedding, userId, documentId, topK);
  }
}

module.exports = searchVectors;
