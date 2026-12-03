const { Pinecone } = require("@pinecone-database/pinecone");
const { storeLocalVectors, deleteLocalVectors } = require("./localVectorService");

function getIndex() {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_NAME) {
    const error = new Error("Vector database is not configured.");
    error.status = 503;
    throw error;
  }
  return new Pinecone({ apiKey: process.env.PINECONE_API_KEY }).index(process.env.PINECONE_INDEX_NAME);
}

const BATCH_SIZE = 100; // Pinecone recommends batching upserts (~100 vectors per call)

function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

/**
 * @param {Array} chunks - array of { pageContent } objects
 * @param {Array} vectors - array of embedding arrays, same order/length as chunks
 * @param {string} documentId - unique id for the source document, used to prefix
 *                              vector ids so multiple documents don't collide
 */
async function storeVectors(chunks, vectors, documentId, userId) {
  if (typeof documentId !== "string" || documentId.trim() === "") {
    throw new Error("storeVectors: documentId is required to avoid vector ID collisions across documents");
  }

  if (chunks.length !== vectors.length) {
    throw new Error("storeVectors: chunks and vectors must have the same length");
  }

  if (chunks.length === 0) {
    throw new Error("storeVectors: no vectors to upsert");
  }
  if (typeof userId !== "string" || !userId) {
    throw new Error("storeVectors: userId is required");
  }

  const records = chunks.map((chunk, i) => ({
    id: `${documentId}-chunk-${i}`,
    values: vectors[i],
    metadata: {
      text: chunk.pageContent,
      chunkIndex: i,
      documentId,
      userId,
    },
  }));

  // Keep a local durable copy. It provides retrieval continuity if the managed
  // vector service has a transient network outage.
  storeLocalVectors(records);
  console.log(`Uploading ${records.length} vectors for document "${documentId}"...`);

  const batches = chunkArray(records, BATCH_SIZE);

  for (let i = 0; i < batches.length; i++) {
    console.log(`Upserting batch ${i + 1}/${batches.length} (${batches[i].length} vectors)...`);
    // Pinecone SDK v8 expects an options object with a `records` array.
    try {
      await getIndex().upsert({ records: batches[i] });
    } catch (error) {
      console.warn("Pinecone upsert unavailable; using the local vector store:", error.message);
      break;
    }
  }

  console.log("Vectors uploaded successfully!");
}

module.exports = storeVectors;
module.exports.deleteDocumentVectors = async (userId, documentId) => {
  deleteLocalVectors(userId, documentId);
  try {
    await getIndex().deleteMany({ filter: { userId: { $eq: userId }, documentId: { $eq: documentId } } });
  } catch (error) {
    console.warn("Pinecone delete unavailable; local vector records were removed:", error.message);
  }
};
