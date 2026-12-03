const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");

async function createChunks(text) {
    if (typeof text !== "string" || !text.trim()) return [];

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 50
    });

    const chunks = await splitter.createDocuments([text.trim()]);

    return chunks;
}

module.exports = createChunks;
