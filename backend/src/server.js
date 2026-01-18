import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import generateTerraformRoute from "./routes/terraform.routes.js";

dotenv.config({ path: path.resolve("./.env") });

console.log("OPENAI KEY LOADED:", process.env.OPENAI_API_KEY ? "YES" : "NO");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/generate-terraform", generateTerraformRoute);

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
