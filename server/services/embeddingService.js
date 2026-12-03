const { HuggingFaceInferenceEmbeddings } =
require("@langchain/community/embeddings/hf");

async function createEmbeddings(chunks) {
    try {
        if (!process.env.HUGGINGFACEHUB_API_KEY) {
            const error = new Error("Embedding service is not configured.");
            error.status = 503;
            throw error;
        }
        if (!Array.isArray(chunks) || chunks.length === 0) return [];
        console.log("Creating embeddings...");

        const embeddings = new HuggingFaceInferenceEmbeddings({
            apiKey: process.env.HUGGINGFACEHUB_API_KEY,
            model: "BAAI/bge-small-en-v1.5",
        });

        const vectors = await embeddings.embedDocuments(
            chunks.map(chunk => chunk.pageContent)
        );

        console.log("Embeddings created:", vectors.length);

        if (!vectors.every((vector) => Array.isArray(vector) && vector.length > 0)) throw new Error("Embedding service returned invalid vectors.");
        return vectors;

    } catch (err) {
        console.error("Embedding Error:", err);
        throw err;
    }
}

module.exports = createEmbeddings;
