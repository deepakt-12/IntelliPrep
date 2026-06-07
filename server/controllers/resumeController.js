const fs = require("fs");

const User = require("../models/User");
const Resume = require("../models/Resume");
const model = require("../services/gemini");

// Helper function to extract text from PDF using pdfjs-dist legacy build
async function extractPDFText(pdfBuffer) {
    try {
        // Use dynamic import for pdfjs-dist legacy build for Node.js compatibility
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        const pdf = await pdfjs.getDocument({data: new Uint8Array(pdfBuffer)}).promise;
        let fullText = "";
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(" ");
            fullText += pageText + "\n";
        }
        
        return fullText;
    } catch (error) {
        console.error("PDF parsing error:", error.message);
        // Fallback: return a basic error message in the text
        return "Resume upload completed but text extraction failed.";
    }
}

exports.uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded or invalid file type"
            });
        }

        // 1. Read file and parse PDF
        const pdfBuffer = fs.readFileSync(req.file.path);
        console.log("Starting PDF text extraction...");
        const extractedText = await extractPDFText(pdfBuffer);
        console.log("PDF extraction complete. Text length:", extractedText.length);

        // 2. Generate analysis prompt
        const prompt = `
Analyze this resume and provide a very concise, flashcard-style review. Avoid long paragraphs.

Please provide:

1. **Score**: A single number out of 100.
2. **SWOT Analysis (Flash Cards)**:
   - **Strengths**: 2-3 bullet points of key strengths.
   - **Weaknesses**: 2-3 bullet points of critical gaps.
   - **Opportunities**: 2-3 bullet points of growth or career opportunities.
   - **Threats**: 2-3 bullet points of external risks (e.g. industry fit, keyword filters).
3. **Key Improvements**: 3 actionable, direct bullet points of what to change.

Resume:

${extractedText}
`;

        let responseText = "";
        let score = 80; // default backup score

        try {
            const result = await model.generateContent(prompt);
            responseText = result?.response?.text
                ? (typeof result.response.text === 'function' ? result.response.text() : result.response.text)
                : "";

            // Extract Score
            const scoreMatch = responseText.match(/(?:score|rating|points)\s*(?::|out of 100|is)?\s*(\d{1,3})/i);
            if (scoreMatch) {
                const parsedScore = parseInt(scoreMatch[1], 10);
                if (parsedScore >= 0 && parsedScore <= 100) {
                    score = parsedScore;
                }
            }
        } catch (geminiError) {
            console.warn("Gemini API request failed, falling back to local resume analysis parser:", geminiError.message);
            // Local fallback analyzer
            const textLower = extractedText.toLowerCase();
            const skillsFound = [];
            const skillsMissing = [];

            const checkSkills = {
                "React": ["react", "frontend developer", "next.js"],
                "Node.js": ["node", "express", "backend"],
                "MongoDB": ["mongo", "nosql", "database"],
                "SQL/Relational": ["sql", "mysql", "postgres"],
                "Docker": ["docker", "container", "devops"],
                "AWS": ["aws", "cloud", "ec2", "s3"],
                "Git/GitHub": ["git", "github", "version control"],
                "Python": ["python", "django", "flask"],
                "TypeScript": ["typescript", "ts"]
            };

            for (const [skill, keywords] of Object.entries(checkSkills)) {
                if (keywords.some(kw => textLower.includes(kw))) {
                    skillsFound.push(skill);
                } else {
                    skillsMissing.push(skill);
                }
            }

            score = 65 + (skillsFound.length * 4);
            if (score > 96) score = 96;

            const strengthsStr = skillsFound.length > 0 
                ? skillsFound.slice(0, 3).map(s => `- Strong expertise/exposure to **${s}**`).join("\n")
                : "- Basic web development skills found";

            const weaknessesStr = skillsMissing.length > 0
                ? skillsMissing.slice(0, 3).map(s => `- Limited keyword matches for **${s}**`).join("\n")
                : "- No major technical gaps found";

            responseText = `## Resume Analysis Report (Local Fallback)

### Score
${score}

### SWOT Analysis
#### Strengths
${strengthsStr}
- Well structured formatting with readable layout

#### Weaknesses
${weaknessesStr}
- Quantifiable business impact metrics could be more explicit

#### Opportunities
- Add cloud computing (AWS/GCP) deployment indicators
- Incorporate unit testing / CI/CD pipeline definitions

#### Threats
- High competition in modern JS stacks requires outstanding project depth
- Standard ATS systems require specific framework terminology matches

### Key Improvements
1. Highlight advanced topics like **database index optimizing** or caching architectures.
2. Incorporate quantified metrics (e.g., "improved performance by 25%") to validate your impact.
3. Link your GitHub and LeetCode tracker links prominently at the top of the header.
`;
        }

        // 5. Save resume metadata to separate document
        await Resume.create({
            userId: req.user.id,
            fileName: req.file.originalname,
            extractedText,
            score,
            analysis: responseText
        });

        // 6. Delete temporary file from disk
        if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        // 7. Save directly to User account
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                resumeScore: score,
                resumeAnalysis: responseText,
                hasResume: true,
                fileName: req.file.originalname,
                extractedText
            },
            { new: true, returnDocument: 'after' }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // 8. Return success and the updated user
        res.json({
            success: true,
            user: updatedUser,
            resume: {
                fileName: req.file.originalname,
                score,
                analysis: responseText,
                extractedText
            }
        });
    } catch (err) {
        console.error("Upload error in resumeController:", err);
        console.error("Error stack:", err.stack);
        // Clean up temp file on error too if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        res.status(500).json({
            message: "Error processing and analyzing resume",
            error: err.message || err
        });
    }
};

// No-op controllers in case frontend tries to hit them, or to keep interface clean
exports.analyzeResume = async (req, res) => {
    res.status(400).json({
        message: "This endpoint is deprecated. Analysis is performed automatically during upload."
    });
};

exports.getResumes = async (req, res) => {
    res.status(400).json({
        message: "This endpoint is deprecated. Resume data is stored directly in the user profile."
    });
};