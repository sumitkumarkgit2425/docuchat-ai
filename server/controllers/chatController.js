const createQueryEmbedding = require("../services/queryEmbeddingService");
const searchVectors = require("../services/searchService");
const generateAnswer = require("../services/llmService");
const { getDocumentForUser } = require("../services/documentService");

exports.chat = async (req, res, next) => {
  try {
    const { question, documentId } = req.body;

    if (!question || typeof question !== "string" || question.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }
    if (!documentId || typeof documentId !== "string") {
      return res.status(400).json({ success: false, message: "Please select an uploaded PDF first." });
    }
    const document = getDocumentForUser(documentId, req.user.userId);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found." });
    }

    if (question.trim().length > 4000) return res.status(400).json({ success: false, message: "Questions must be 4,000 characters or fewer." });
    console.log(`[RAG chat] Question: ${JSON.stringify(question.trim())}; documentId: ${documentId}`);
    // Step 1: Create query embedding
    const queryEmbedding = await createQueryEmbedding(question);

    // Step 2: Search Pinecone
    const results = await searchVectors(queryEmbedding, req.user.userId, documentId);
    const topScore = results.length ? results[0].score : null;
    console.log(`[RAG chat] Retrieved chunk count: ${results.length}; top similarity score: ${topScore ?? "none"}; source: ${results[0]?.source || "none"}`);

    if (!results.length) {
      return res.status(200).json({ success: true, question, answer: "I couldn't find that information in the uploaded PDF." });
    }

    // Step 3: Generate grounded answer using LLM
    const answer = await generateAnswer(question, results, document);

    // Step 4: Send response
    res.status(200).json({
      success: true,
      question,
      answer,
    });

  } catch (error) {
    if (!error.status) error.status = 500;
    next(error);
  }
};
