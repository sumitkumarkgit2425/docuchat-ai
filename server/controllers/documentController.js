const { getUserDocuments, getDocumentForUser, deleteDocumentForUser } = require("../services/documentService");
const { deleteDocumentVectors } = require("../services/pineconeService");

exports.listDocuments = (req, res, next) => {
  try {
    const documents = getUserDocuments(req.user.userId).map(({ id, name, size, totalChunks, createdAt }) => ({ id, name, size, totalChunks, createdAt }));
    res.json({ success: true, documents });
  } catch (error) { next(error); }
};

exports.deleteDocument = async (req, res, next) => {
  try {
    const document = getDocumentForUser(req.params.documentId, req.user.userId);
    if (!document) return res.status(404).json({ success: false, message: "Document not found." });
    await deleteDocumentVectors(req.user.userId, document.id);
    deleteDocumentForUser(document.id, req.user.userId);
    return res.json({ success: true, message: "Document deleted." });
  } catch (error) { return next(error); }
};
