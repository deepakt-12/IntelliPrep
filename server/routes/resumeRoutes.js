const express = require("express");

const auth =
    require("../middleware/authMiddleware");

const upload =
    require("../middleware/upload");

const {
    uploadResume,
    analyzeResume,
    getResumes
} = require("../controllers/resumeController");

const router = express.Router();

router.post(
    "/upload",
    auth,
    upload.single("resume"),
    uploadResume
);

router.get(
    "/analyze/:id",
    auth,
    analyzeResume
);

router.get(
    "/",
    auth,
    getResumes
);

module.exports = router;