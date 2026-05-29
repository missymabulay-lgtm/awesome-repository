/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { INITIAL_PAPERS } from "./src/data/papers";
import { Paper } from "./src/types";

// In-memory representation of research repository database
let papersDatabase: Paper[] = [...INITIAL_PAPERS];

// Lazy initialization of Gemini API client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // --- API Routes ---

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", papersCount: papersDatabase.length });
  });

  // Get all research papers
  app.get("/api/papers", (req, res) => {
    res.json(papersDatabase);
  });

  // Create or add a paper manually
  app.post("/api/papers", (req, res) => {
    try {
      const { title, authors, authorType, abstract, journal, year, category, keywords, researchType, doi, fullText, campus } = req.body;
      
      if (!title || !authors || !authorType || !abstract || !year || !category || !researchType) {
        return res.status(400).json({ error: "Required fields are missing: title, authors, authorType, abstract, year, category, or researchType" });
      }

      const newPaper: Paper = {
        id: `paper-${Date.now()}`,
        title,
        authors: Array.isArray(authors) ? authors : [authors],
        authorType: authorType === "Learners" ? "Learners" : "Employees",
        abstract,
        journal: journal || "Elizabeth Seton School Private Research Repository",
        year: Number(year),
        category,
        keywords: Array.isArray(keywords) ? keywords : keywords ? String(keywords).split(",").map((k: string) => k.trim()) : [],
        researchType,
        doi: doi || `10.5555/${Math.floor(100000 + Math.random() * 900000)}`,
        fullText: fullText || "",
        campus: campus || "Las Piñas"
      };

      papersDatabase.unshift(newPaper);
      res.status(201).json(newPaper);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete a paper from the repository
  app.delete("/api/papers/:id", (req, res) => {
    const { id } = req.params;
    const index = papersDatabase.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Paper not found." });
    }
    papersDatabase.splice(index, 1);
    res.json({ success: true, message: "Paper deleted successfully." });
  });

  // Update an existing paper's metadata
  app.put("/api/papers/:id", (req, res) => {
    try {
      const { id } = req.params;
      const index = papersDatabase.findIndex(p => p.id === id);
      if (index === -1) {
        return res.status(404).json({ error: "Paper not found." });
      }

      const { title, authors, authorType, abstract, journal, year, category, keywords, researchType, doi, fullText, campus } = req.body;

      papersDatabase[index] = {
        ...papersDatabase[index],
        title: title || papersDatabase[index].title,
        authors: Array.isArray(authors) ? authors : papersDatabase[index].authors,
        authorType: authorType || papersDatabase[index].authorType,
        abstract: abstract !== undefined ? abstract : papersDatabase[index].abstract,
        journal: journal || papersDatabase[index].journal,
        year: year !== undefined ? Number(year) : papersDatabase[index].year,
        category: category || papersDatabase[index].category,
        keywords: Array.isArray(keywords) ? keywords : papersDatabase[index].keywords,
        researchType: researchType || papersDatabase[index].researchType,
        doi: doi !== undefined ? doi : papersDatabase[index].doi,
        fullText: fullText !== undefined ? fullText : papersDatabase[index].fullText,
        campus: campus || papersDatabase[index].campus
      };

      res.json(papersDatabase[index]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Extract metadata from raw text or uploaded PDF/text file using Gemini
  app.post("/api/papers/extract", async (req, res) => {
    try {
      const { text, fileData, mimeType, fileName } = req.body;
      if ((!text || text.trim() === "") && !fileData) {
        return res.status(400).json({ error: "Please provide either document text/notes or an uploaded file to analyze." });
      }

      const ai = getGeminiClient();
      let contents: any[] = [];

      if (fileData) {
        // base64 file data provided
        const base64Clean = fileData.includes(",") ? fileData.split(",")[1] : fileData;
        contents.push({
          inlineData: {
            mimeType: mimeType || "application/pdf",
            data: base64Clean
          }
        });
        contents.push({
          text: `Analyze the uploaded scientific research file titled "${fileName || 'document.pdf'}". Carefully read the entire content, parse its title, abstract, methodology, authors, year, journal/conference, keywords, and any other relevant metadata. 
          Return a completely structured, high-fidelity metadata JSON object according to the schema. If any fields are not clearly found in the document, predict or construct them logically based on the document's academic content.`
        });
      } else {
        // Fallback to raw text
        contents.push({
          text: `Analyze the following academic notes, text fragment, draft or abstract, and extract or predict the structured academic metadata. Be professional and ensure all fields are logical and comprehensive.
      
Text to analyze:
"""
${text}
"""`
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: "You are an advanced academic research assistant. Extract details and generate missing attributes gracefully to form a complete metadata file. Ensure year is numeric, author names are well-formatted, and keywords are highly relevant.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "The full, high-fidelity title of the paper. If not clear, construct a fully detailed, professional academic title based on the concepts."
              },
              authors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of author names (formatted as Firstname Lastname). If no authors are found, invent 1-2 realistic academic names."
              },
              authorType: {
                type: Type.STRING,
                description: "Determine whether the authors are most likely 'Learners' (students, researchers-in-training) or 'Employees' (faculty members, professional experts, administrative researchers). Must be one of: 'Learners', 'Employees'."
              },
              abstract: {
                type: Type.STRING,
                description: "A comprehensive, beautifully worded academic-style abstract summarizing the core problem, methodology, findings, and general impact."
              },
              journal: {
                type: Type.STRING,
                description: "The name of a fitting peer-reviewed journal or major international conference name or publisher (e.g. ESS Journal, Student Research Board, etc.)."
              },
              year: {
                type: Type.INTEGER,
                description: "The estimated publication year (normally 2020-2026). Default to 2026."
              },
              category: {
                type: Type.STRING,
                description: "Pick the most suitable academic discipline: 'Computer Science', 'Biomedicine', 'Quantum Physics', 'Neuroscience', 'Materials Science', 'Economics', 'Humanities', 'Social Sciences', 'Environmental Science'."
              },
              keywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 3 to 6 highly accurate academic keywords."
              },
              researchType: {
                type: Type.STRING,
                description: "The type of research, such as: 'Experimental Research', 'Applied Research', 'Case Study', 'Action Research', 'Theoretical Analysis', 'Systematic Review'."
              },
              doi: {
                type: Type.STRING,
                description: "Construct a valid DOI format like '10.xxxx/yyyy' where xxxx is a 4-digit publisher code and yyyy is a random string."
              }
            },
            required: ["title", "authors", "authorType", "abstract", "journal", "year", "category", "keywords", "researchType", "doi"]
          }
        }
      });

      const jsonStr = response.text?.trim() || "{}";
      const metadata = JSON.parse(jsonStr);
      
      // Inject full text as input description
      if (fileData) {
        metadata.fullText = `[Formally Uploaded PDF Document: ${fileName || 'unnamed.pdf'}]\n\nAbstract: ${metadata.abstract || ''}`;
        metadata.uploadedFileName = fileName || 'document.pdf';
        metadata.isUserUpload = true;
      } else {
        metadata.fullText = text;
        metadata.isUserUpload = true;
      }

      res.json(metadata);
    } catch (err: any) {
      console.error("Extraction error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Summarize a specific paper with specified modes
  app.post("/api/papers/summarize", async (req, res) => {
    try {
      const { paperId, mode } = req.body;
      if (!paperId) {
        return res.status(400).json({ error: "Missing required field: paperId" });
      }

      const paper = papersDatabase.find(p => p.id === paperId);
      if (!paper) {
        return res.status(404).json({ error: "Paper not found" });
      }

      const ai = getGeminiClient();
      
      let systemPrompt = "You are a master scientific reviewer capable of breaking down complex studies with extreme clarity, depth, and scholarly tone. Use clean, professional headings, bullet points, and highlight terms in bold. Avoid generic summaries; refer specifically to the abstract and findings of the paper provided.";
      let userPrompt = "";

      const paperDetails = `Title: ${paper.title}
Authors: ${paper.authors.join(", ")}
Source Journal: ${paper.journal}
Publication Year: ${paper.year}
Classification: ${paper.authorType} (${paper.researchType})
Category: ${paper.category}
Keywords: ${paper.keywords.join(", ")}
Abstract: ${paper.abstract}
Full Text Excerpt:
${paper.fullText || "No full text provided."}`;

      if (mode === "quick") {
        userPrompt = `Please generate a Quick Executive Summary for the following paper. It MUST contain:
1. **Core Thesis & Significance**: Introduce the problem and why it matters in 2-3 sentences.
2. **Three Key Takeaways (Bullet Points)**: State the major technical/scientific breakthroughs.
3. **Research Questions Addressed**: Identify 2 key questions this paper answers.
4. **Primary Conclusion**: The ultimate conclusion or impact in a single elegant quote-box.

Paper context:
${paperDetails}`;
      } else if (mode === "methodology") {
        userPrompt = `Please perform a Technical Methodology Deep-Dive. Analyze and describe:
1. **Experimental Setup & Design**: The exact architecture, sample populations, parameters, and simulated/empirical structures.
2. **Mathematical/Procedural Formulations**: Break down any algorithms, mathematical theories, or techniques used (e.g. attention layers, gradient-doping, model layers).
3. **Control Variables & Benchmarks**: How did they isolate results and what baselines did they clear?
4. **Methodological Strengths & Novelty**: What makes this method unique compared to prior approaches?

Paper context:
${paperDetails}`;
      } else if (mode === "findings") {
        userPrompt = `Please compile a Quantitative Results & Findings Report. Provide:
1. **Key Statistical Milestones**: Highlight all percentages, ratios, speeds, efficiency improvements, or metric enhancements mentioned in the abstract or excerpt.
2. **Analysis of Proof Systems**: What quantitative data or charts/measurements substantiate their core hypothesis? 
3. **Mechanisms of Action**: Detail exactly *how* the improvements were achieved according to the text.
4. **Commercial & Downstream Feasibility**: What are the practical applications of these findings in logistics, healthcare, energy, or fiscal policy?

Paper context:
${paperDetails}`;
      } else if (mode === "critical") {
        userPrompt = `Please compile a Peer Review & Critical Analysis. Be objective and constructively critical:
1. **Latent Caveats & Assumptions**: What implicit boundaries or variables did the authors assume or gloss over?
2. **Scope Constraints**: What environments, demographics, physical scales, or settings are outside the validated scope of this paper?
3. **Threats to Validity**: Are there issues with mock datasets, small animal models, or ideal laboratory conditions?
4. **Proposed Future Refinements**: Offer 2 highly specific, technically sound ideas for next-generation research to address these vulnerabilities.

Paper context:
${paperDetails}`;
      } else {
        return res.status(400).json({ error: `Invalid summary mode: ${mode}` });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: { systemInstruction: systemPrompt }
      });

      res.json({ summary: response.text });
    } catch (err: any) {
      console.error("Summarization error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Synthesize a literature review paper among selected papers
  app.post("/api/papers/synthesize", async (req, res) => {
    try {
      const { paperIds, topic } = req.body;
      if (!paperIds || !Array.isArray(paperIds) || paperIds.length < 2) {
        return res.status(400).json({ error: "Please select at least 2 papers to perform a literature synthesis." });
      }

      const selectedPapers = papersDatabase.filter(p => paperIds.includes(p.id));
      if (selectedPapers.length < 2) {
        return res.status(404).json({ error: "One or more selected papers could not be found." });
      }

      const ai = getGeminiClient();

      const papersMarkdownList = selectedPapers.map((p, index) => {
        return `[Paper ${index + 1}]
Title: ${p.title}
Authors: ${p.authors.join(", ")}
Journal: ${p.journal} (${p.year})
Abstract: ${p.abstract}
Keywords: ${p.keywords.join(", ")}
Full Text: ${p.fullText || "None"}`;
      }).join("\n\n---\n\n");

      const prompt = `Perform a high-level academic literature synthesis or comparative review. The synthesis should align with the user-defined synthesis focus topic.
      
Synthesis Focus Topic: "${topic || "General Interdisciplinary Connections & Theoretical Convergence"}"

List of Papers to Synthesize:
${papersMarkdownList}

Please structure standard academic review sections exactly as follows in your response:
1. **Title**: Generate a compelling academic synthesis title at the top (e.g. "Synthesizing X and Y: A Comparative Mini-Review...").
2. **Introduction & Contextual Convergence**: How do these papers intersect around the chosen topic? Frame a high-level narrative.
3. **Comparative Analysis of Methodologies**: Compare and contrast their technical architectures, systems, and experimental scales.
4. **Synergy of Findings**: Explain how the results of one paper support, challenge, or complement the results of the others.
5. **Combined Future Horizons**: Highlight any major cross-disciplinary applications or combined architectures that would merge their accomplishments (e.g., combining AI pathfinding with quantum coherence, or neural cognitive loads with energetic devices).
6. **Scholarly Citation Reference list**: Generate simple academic bibliography references for these papers with their DOIs.`;

      const abstractComparePrompt = `Perform a high-level academic literature synthesis and comparative review of the abstracts of the following selected research papers.
      
      List of Paper Abstracts to Compare:
      ${papersMarkdownList}
      
      Please structure standard academic review sections exactly as follows in your response:
      1. **Title**: Generate a compelling academic synthesis title at the top (e.g. "Abstractive Comparative Review: [Key Unified Theme]").
      2. **Abstract Alignment & Core Research Goals**: How do the research problems, objectives, or central thesis statements outlined in these abstracts compare, overlap, or diverge?
      3. **Comparative Analysis of Methodologies**: Compare and contrast the research design, systems, or methods outlined in each abstract.
      4. **Thematic Synergy of Findings**: Explain how the claims, results, or key findings in these abstracts complement, support, or challenge one another.
      5. **Combined Future Horizons**: Highlight major interdisciplinary research pathways or opportunities that arise from synthesizing these abstracts.
      6. **Scholarly Citation Bibliography**: Generate simple academic bibliography references for these papers with their DOIs.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: abstractComparePrompt,
        config: {
          systemInstruction: "You are an Elite Academic Editor and Principal Investigator. Synthesize deep cross-disciplinary linkages with elegant, sophisticated syntax. Use Markdown headers and clean structures."
        }
      });

      res.json({ synthesis: response.text });
    } catch (err: any) {
      console.error("Synthesis error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Serve Client Front-End Assets ---

  // Vite development integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Configuring Vite Dev Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving static files
    console.log("Serving Production Static Builds...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully running on port ${PORT}`);
  });
}

// Global promise boundary catching startup failures
startServer().catch((error) => {
  console.error("Critical error starting the server:", error);
});
