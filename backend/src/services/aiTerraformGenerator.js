import OpenAI from "openai";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve("./.env") });

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateTerraformWithAI = async (infraSpec) => {
  const prompt = `
You are a DevOps expert.
Generate Terraform files for the following infrastructure JSON.
Return ONLY valid Terraform code.

JSON:
${JSON.stringify(infraSpec, null, 2)}

Split output clearly into:
---provider.tf---
---main.tf---
---variables.tf---
---outputs.tf---
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
  });

  const output = response.choices[0].message.content;

  // Parse sections into separate files
  const files = {};
  const sections = output.split(/---(.*?)---/g); // ['', 'provider.tf', 'content', ...]
  for (let i = 1; i < sections.length; i += 2) {
    const name = sections[i].trim();
    const content = sections[i + 1].trim();
    files[name] = content;
  }

  return files; // { "provider.tf": "...", "main.tf": "...", ... }
};
