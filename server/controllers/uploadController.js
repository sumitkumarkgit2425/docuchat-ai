const extractTextFromPDF = require("../services/pdfService");
const createChunks = require("../utils/chunks");
const createEmbeddings = require("../services/embeddingService");
const storeVectors = require("../services/pineconeService");
const { randomUUID } = require("crypto");
const fs = require("fs");
const { createDocument, getUserDocuments } = require("../services/documentService");

exports.uploadPDF = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No PDF uploaded",
      });
    }

    const filePath = req.file.path;
    // Generate one stable identifier for this upload. It is used in every
    // vector ID, so chunks from different PDFs can never overwrite each other.
    const documentId = randomUUID();
    const duplicate = getUserDocuments(req.user.userId).find(
      (document) => document.name === req.file.originalname && document.size === req.file.size
    );
    if (duplicate) {
      return res.status(409).json({ success: false, message: "This PDF has already been uploaded." });
    }

    // Step 1: Extract text from PDF
    const extractedText = await extractTextFromPDF(filePath);
    console.log(`[RAG upload] Extracted text length: ${extractedText.length}`);

    // Step 2: Split text into chunks
    const chunks = await createChunks(extractedText);
    console.log(`[RAG upload] Chunk count: ${chunks.length}`);

    if (chunks.length === 0) {
      return res.status(422).json({
        success: false,
        message: "The PDF does not contain extractable text",
      });
    }

    // Step 3: Generate embeddings
    const vectors = await createEmbeddings(chunks);
    console.log(`[RAG upload] Embedding dimension: ${vectors[0]?.length || 0}`);

    // Step 4: Store vectors in Pinecone
    await storeVectors(chunks, vectors, documentId, req.user.userId);
    const document = createDocument({
      id: documentId, userId: req.user.userId, name: req.file.originalname, size: req.file.size,
      totalChunks: chunks.length, createdAt: new Date().toISOString(),
    });

    // Step 5: Send response
    res.status(200).json({
      success: true,
      message: "PDF uploaded and stored in Pinecone successfully",
      totalChunks: chunks.length,
      vectorDimension: vectors[0].length,
      document: { id: document.id, name: document.name, size: document.size, totalChunks: document.totalChunks },
    });

  } catch (error) {
    if (!error.status) error.status = 500;
    next(error);
  } finally {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
  }
};
