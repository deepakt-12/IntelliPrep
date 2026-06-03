const fs = require("fs");
const { PDFParse } = require("pdf-parse");

const Resume = require("../models/Resume");
const model = require("../services/gemini");

exports.uploadResume =
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "No file uploaded or invalid file type"
                });
            }

            const pdfBuffer =
                fs.readFileSync(req.file.path);

            const parser = new PDFParse({ data: pdfBuffer });
            const parsed = await parser.getText();
            const extractedText = parsed.text;
            await parser.destroy();

            const resume =
                await Resume.create({
                    userId: req.user.id,

                    fileName:
                        req.file.originalname,

                    filePath: req.file.path,

                    extractedText:
                        extractedText
                });

            res.json({
                success: true,
                resume
            });
        } catch (err) {
            console.log(err);

            res.status(500).json(err);
        }
    };

exports.analyzeResume =
    async (req, res) => {
        try {
            const resume =
                await Resume.findById(
                    req.params.id
                );

            if (!resume) {
                return res.status(404).json({
                    message: "Resume not found"
                });
            }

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

${resume.extractedText}
`;

            const result =
                await model.generateContent(
                    prompt
                );

            const response =
                result.response.text();

            // Try to extract a score out of 100 from the response (optional but nice, or we can just save it as text)
            // Let's store the text analysis in the database
            resume.analysis = response;

            // Simple regex to look for "score: XX" or similar in the output, to save it to resume.score if possible
            const scoreMatch = response.match(/(?:score|rating|points)\s*(?::|out of 100|is)?\s*(\d{1,3})/i);
            if (scoreMatch) {
                const parsedScore = parseInt(scoreMatch[1], 10);
                if (parsedScore >= 0 && parsedScore <= 100) {
                    resume.score = parsedScore;
                }
            }

            await resume.save();

            res.json({
                success: true,
                analysis: response,
                score: resume.score
            });
        } catch (err) {
            console.log(err);
            res.status(500).json({
                message: "Error analyzing resume",
                error: err.message || err
            });
        }
    };

exports.getResumes =
    async (req, res) => {
        try {
            const resumes =
                await Resume.find({
                    userId: req.user.id
                }).sort({ createdAt: -1 });

            res.json({
                success: true,
                resumes
            });
        } catch (err) {
            console.log(err);
            res.status(500).json({
                message: "Error fetching resumes",
                error: err.message || err
            });
        }
    };