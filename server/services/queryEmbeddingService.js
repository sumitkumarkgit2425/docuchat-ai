const { HuggingFaceInferenceEmbeddings } =
  require("@langchain/community/embeddings/hf");

function getEmbeddingModel() {
  if (!process.env.HUGGINGFACEHUB_API_KEY) {
    const error = new Error("Embedding service is not configured.");
    error.status = 503;
    throw error;
  }

  return new HuggingFaceInferenceEmbeddings({
    apiKey: process.env.HUGGINGFACEHUB_API_KEY,
    model: "BAAI/bge-small-en-v1.5",
  });
}

async function createQueryEmbedding(question) {
  try {
    if (!question || question.trim() === "") {
      throw new Error("Question is required");
    }

    console.log("Creating query embedding...");

    const embeddings = getEmbeddingModel();

    // Use the SAME LangChain embedding implementation
    // that was used when creating the PDF chunk embeddings.
    const vector = await embeddings.embedQuery(question.trim());

    if (!Array.isArray(vector) || vector.length === 0) {
      throw new Error("Embedding service returned an invalid vector.");
    }

    console.log(
      `[RAG chat] Query embedding dimension: ${vector.length}`
    );

    return vector;
  } catch (error) {
    console.error("Error creating query embedding:", error);
    throw error;
  }
}

module.exports = createQueryEmbedding;