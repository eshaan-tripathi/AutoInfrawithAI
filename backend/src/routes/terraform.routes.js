import express from "express";
import { generateTerraformWithAI } from "../services/aiTerraformGenerator.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { infraSpec } = req.body;

    if (!infraSpec) {
      return res.status(400).json({ error: "Missing infraSpec in request body" });
    }

    // Call AI service to generate Terraform
    const tfFiles = await generateTerraformWithAI(infraSpec);

    return res.json(tfFiles); // { "provider.tf": "...", "main.tf": "...", ... }
  } catch (err) {
    console.error("Error generating Terraform:", err);
    res.status(500).json({ error: "Failed to generate Terraform" });
  }
});

export default router;
