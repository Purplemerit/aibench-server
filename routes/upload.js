import express from 'express';
import multer from 'multer';
import csv from 'csv-parser';
import fs from 'fs';
import AIModel from '../models/AIModel.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// Helper function to parse CSV field
const parseField = (value) => {
  if (value === undefined || value === null || value === '') return null;
  if (value === 'Unknown' || value === 'N/A') return null;
  return value;
};

const parseNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const num = parseFloat(value);
  return isNaN(num) ? null : num;
};

// Upload CSV endpoint
router.post('/upload-csv', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const results = [];
    const filePath = req.file.path;

    // Read and parse CSV
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        const modelData = {
          modelName: parseField(data['Model Name']),
          organization: parseField(data['Organization']),
          releaseDate: parseField(data['Release Date']),
          parameters: parseField(data['Parameters']),
          modelType: parseField(data['Model Type']),
          openSource: parseField(data['Open Source']),
          license: parseField(data['License']),
          contextWindow: parseField(data['Context Window']),
          maxOutputTokens: parseField(data['Max Output Tokens']),
          apiAvailable: parseField(data['API Available']),
          inputPrice: parseField(data['Input Price (per 1M tokens)']),
          outputPrice: parseField(data['Output Price (per 1M tokens)']),
          
          // Benchmark Scores
          mmluScore: parseNumber(data['MMLU Score']),
          humanEvalScore: parseNumber(data['HumanEval Score']),
          gsm8kScore: parseNumber(data['GSM8K Score']),
          mathScore: parseNumber(data['MATH Score']),
          truthfulQAScore: parseNumber(data['TruthfulQA Score']),
          arcScore: parseNumber(data['ARC Score']),
          hellaSwagScore: parseNumber(data['HellaSwag Score']),
          winograndeScore: parseNumber(data['Winogrande Score']),
          bbhScore: parseNumber(data['BBH Score']),
          fidScore: parseNumber(data['FID Score']),
          clipScore: parseNumber(data['CLIP Score']),
          mosScore: parseNumber(data['MOS Score']),
          
          // Capabilities
          codingLanguages: parseField(data['Coding Languages']),
          naturalLanguages: parseField(data['Natural Languages']),
          trainingDataCutoff: parseField(data['Training Data Cutoff']),
          specialFeatures: parseField(data['Special Features']),
          
          // Technical Specs
          trainingCompute: parseField(data['Training Compute (FLOPs)']),
          gpuRequirements: parseField(data['GPU Requirements']),
          memoryFootprint: parseField(data['Memory Footprint (GB)']),
          recommendedVRAM: parseField(data['Recommended VRAM (GB)']),
          latency: parseField(data['Latency (ms)']),
          throughput: parseField(data['Throughput (tokens/sec)']),
          energyEfficiency: parseField(data['Energy Efficiency']),
          
          // Community Metrics
          githubStars: parseField(data['GitHub Stars']),
          huggingfaceDownloads: parseField(data['HuggingFace Downloads']),
          paperCitations: parseField(data['Paper Citations']),
          
          // Usage Rights
          commercialUseAllowed: parseField(data['Commercial Use Allowed']),
          derivativeUseAllowed: parseField(data['Derivative Use Allowed']),
          
          // Architecture
          modelArchitecture: parseField(data['Model Architecture']),
          trainingDatasetSize: parseField(data['Training Dataset Size']),
          modelVersion: parseField(data['Model Version']),
          
          // Modality Support
          imageSupport: parseField(data['Image Support']),
          audioSupport: parseField(data['Audio Support']),
          videoSupport: parseField(data['Video Support']),
          
          // Safety Metrics
          biasScore: parseNumber(data['Bias Score']),
          toxicityScore: parseNumber(data['Toxicity Score']),
          factualityScore: parseNumber(data['Factuality Score']),
          
          // Platform Support
          supportsVLLM: parseField(data['Supports vLLM']),
          supportsOllama: parseField(data['Supports Ollama']),
          supportsLMStudio: parseField(data['Supports LM Studio']),
          apiOnly: parseField(data['API Only']),
          
          // Documentation
          researchPaperURL: parseField(data['Research Paper URL']),
          modelCardURL: parseField(data['Model Card URL']),
          doi: parseField(data['DOI']),
          licenseSPDX: parseField(data['License SPDX']),
          dataSource: parseField(data['Data Source']),
          
          // Overall Metrics
          overallBenchmarkScore: parseNumber(data['Overall Benchmark Score']),
          qualityRating: parseField(data['Quality Rating']),
          speedRating: parseField(data['Speed Rating']),
          priceRating: parseField(data['Price Rating']),
          deploymentComplexity: parseField(data['Deployment Complexity']),
          recommendedUseCases: parseField(data['Recommended Use Cases']),
          trainingDatasetNames: parseField(data['Training Dataset Names']),
          modelSizeOnDisk: parseField(data['Model Size on Disk']),
          ecosystemSupport: parseField(data['Ecosystem Support']),
          llmRankScore: parseField(data['LLM Rank Score']),
          benchmarkEvalDate: parseField(data['Benchmark Eval Date']),
          apiEndpoint: parseField(data['API Endpoint']),
          langChainSupport: parseField(data['LangChain Support']),
          llamaIndexSupport: parseField(data['LlamaIndex Support']),
          safetyCertifications: parseField(data['Safety Certifications']),
          modelTier: parseField(data['Model Tier']),
          datasetLastUpdated: parseField(data['Dataset Last Updated']),
          trainingDataComposition: parseField(data['Training Data Composition']),
          evaluationFramework: parseField(data['Evaluation Framework']),
          releaseNotes: parseField(data['Release Notes']),
          modelFootprint: parseField(data['Model Footprint (Params + Disk)']),
          
          // Ranking
          globalRankScore: parseNumber(data['Global Rank Score']),
          globalRankPosition: parseNumber(data['Global Rank Position']),
          dataConfidenceScore: parseNumber(data['Data Confidence Score']),
          dataConfidenceRating: parseField(data['Data Confidence Rating']),
          masterRankScore: parseNumber(data['Master Rank Score']),
          masterRankPosition: parseNumber(data['Master Rank Position']),
          
          // Verification
          doiLink: parseField(data['DOI Link']),
          doiVerificationStatus: parseField(data['DOI Verification Status']),
          exactDiskSize: parseNumber(data['Exact Disk Size (GB)']),
          historicalChangelog: parseField(data['Historical Changelog']),
          confidenceSourceBreakdown: parseField(data['Confidence Source Breakdown']),
          verifiedSources: parseField(data['Verified Sources']),
          estimatedFields: parseField(data['Estimated Fields']),
          paramsCount: parseNumber(data['__params_count'])
        };
        
        results.push(modelData);
      })
      .on('end', async () => {
        try {
          // Clear existing data
          await AIModel.deleteMany({});
          
          // Insert new data
          await AIModel.insertMany(results);
          
          // Delete uploaded file
          fs.unlinkSync(filePath);
          
          res.json({ 
            success: true, 
            message: `Successfully uploaded ${results.length} models`,
            count: results.length 
          });
        } catch (error) {
          console.error('Database error:', error);
          res.status(500).json({ error: 'Error saving to database', details: error.message });
        }
      })
      .on('error', (error) => {
        console.error('CSV parsing error:', error);
        res.status(500).json({ error: 'Error parsing CSV file', details: error.message });
      });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Error uploading file', details: error.message });
  }
});

export default router;
