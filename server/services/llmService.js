const { InferenceClient } = require("@huggingface/inference");

function getAI() {
  if (!process.env.HUGGINGFACEHUB_API_KEY) {
    const error = new Error("Hugging Face API service is not configured.");
    error.status = 503;
    throw error;
  }

  return new InferenceClient(process.env.HUGGINGFACEHUB_API_KEY);
}

async function generateAnswer(question, chunks, document = {}) {
  try {
    const chunkContext = chunks
      .map((chunk) => chunk.text)
      .join("\n\n");

    const context = `Document name: ${
      document.name || "Unknown"
    }\n\n${chunkContext}`;

    console.log(`[RAG chat] Context length: ${context.length}`);

    const prompt = `You are a PDF question-answering assistant.

Answer the user's question using ONLY the supplied PDF context.

If the answer is not present in the context, reply exactly:
I couldn't find that information in the uploaded PDF.

PDF context:
${context}

Question:
${question}

Answer:`;

    const response = await getAI().chatCompletion({
      model: "meta-llama/Llama-3.1-8B-Instruct",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 500,
    });

    const answer = response.choices?.[0]?.message?.content?.trim();

    return (
      answer ||
      "I couldn't find that information in the uploaded PDF."
    );
  } catch (error) {
    console.error("Hugging Face Error:", error);
    throw error;
  }
}

module.exports = generateAnswer;