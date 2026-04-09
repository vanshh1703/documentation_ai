const express = require('express');
const multer = require('multer');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const FormData = require('form-data');

const app = express();
const PORT = 5000;
const PYTHON_SERVICE_URL = 'http://localhost:8000/process-pdf';
const MANUALS_FILE = path.join(__dirname, 'manuals.json');

// Middleware
app.use(cors());
app.use(express.json());

// Ensure upload directory exists
const uploadDir = path.join(__dirname, 'uploads');
fs.ensureDirSync(uploadDir);

// Persistence: Load manuals from file on startup
let manuals = {};
if (fs.existsSync(MANUALS_FILE)) {
  try {
    manuals = fs.readJsonSync(MANUALS_FILE);
  } catch (e) {
    console.error('Error loading manuals.json:', e);
    manuals = {};
  }
}

const saveManuals = () => {
  try {
    fs.writeJsonSync(MANUALS_FILE, manuals, { spaces: 2 });
  } catch (e) {
    console.error('Error saving manuals.json:', e);
  }
};

const pythonImagesDir = path.resolve(__dirname, '..', 'python-service', 'extracted_images');
app.use('/images', express.static(pythonImagesDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

app.post('/upload', upload.single('pdf'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(req.file.path));

    const response = await axios.post(PYTHON_SERVICE_URL, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });

    const manualData = response.data;
    const manualId = manualData.job_id;
    
    // Persist manual data
    manuals[manualId] = manualData;
    saveManuals();

    res.json({
      success: true,
      manualId,
      message: 'Processing complete'
    });
  } catch (error) {
    console.error('Error processing PDF:', error.message);
    res.status(500).json({ error: `Failed to process PDF: ${error.message}` });
  } finally {
    if (req.file && fs.existsSync(req.file.path)) {
      await fs.remove(req.file.path);
    }
  }
});

app.get('/manual/:id', (req, res) => {
  const manual = manuals[req.params.id];
  if (!manual) {
    return res.status(404).json({ error: 'Manual not found' });
  }
  res.json(manual);
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
