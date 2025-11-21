import mongoose from 'mongoose';

const aiModelSchema = new mongoose.Schema({
  modelName: { type: String, required: true, index: true },
  organization: { type: String, index: true },
  releaseDate: String,
  parameters: String,
  modelType: { type: String, index: true },
  openSource: String,
  license: String,
  contextWindow: String,
  maxOutputTokens: String,
  apiAvailable: String,
  inputPrice: String,
  outputPrice: String,
  
  // Benchmark Scores
  mmluScore: Number,
  humanEvalScore: Number,
  gsm8kScore: Number,
  mathScore: Number,
  truthfulQAScore: Number,
  arcScore: Number,
  hellaSwagScore: Number,
  winograndeScore: Number,
  bbhScore: Number,
  fidScore: Number,
  clipScore: Number,
  mosScore: Number,
  
  // Capabilities
  codingLanguages: String,
  naturalLanguages: String,
  trainingDataCutoff: String,
  specialFeatures: String,
  
  // Technical Specs
  trainingCompute: String,
  gpuRequirements: String,
  memoryFootprint: String,
  recommendedVRAM: String,
  latency: String,
  throughput: String,
  energyEfficiency: String,
  
  // Community Metrics
  githubStars: String,
  huggingfaceDownloads: String,
  paperCitations: String,
  
  // Usage Rights
  commercialUseAllowed: String,
  derivativeUseAllowed: String,
  
  // Architecture
  modelArchitecture: String,
  trainingDatasetSize: String,
  modelVersion: String,
  
  // Modality Support
  imageSupport: String,
  audioSupport: String,
  videoSupport: String,
  
  // Safety Metrics
  biasScore: Number,
  toxicityScore: Number,
  factualityScore: Number,
  
  // Platform Support
  supportsVLLM: String,
  supportsOllama: String,
  supportsLMStudio: String,
  apiOnly: String,
  
  // Documentation
  researchPaperURL: String,
  modelCardURL: String,
  doi: String,
  licenseSPDX: String,
  dataSource: String,
  
  // Overall Metrics
  overallBenchmarkScore: Number,
  qualityRating: String,
  speedRating: String,
  priceRating: String,
  deploymentComplexity: String,
  recommendedUseCases: String,
  trainingDatasetNames: String,
  modelSizeOnDisk: String,
  ecosystemSupport: String,
  llmRankScore: String,
  benchmarkEvalDate: String,
  apiEndpoint: String,
  langChainSupport: String,
  llamaIndexSupport: String,
  safetyCertifications: String,
  modelTier: String,
  datasetLastUpdated: String,
  trainingDataComposition: String,
  evaluationFramework: String,
  releaseNotes: String,
  modelFootprint: String,
  
  // Ranking
  globalRankScore: Number,
  globalRankPosition: Number,
  dataConfidenceScore: Number,
  dataConfidenceRating: String,
  masterRankScore: Number,
  masterRankPosition: Number,
  
  // Verification
  doiLink: String,
  doiVerificationStatus: String,
  exactDiskSize: Number,
  historicalChangelog: String,
  confidenceSourceBreakdown: String,
  verifiedSources: String,
  estimatedFields: String,
  paramsCount: Number
}, { 
  timestamps: true 
});

// Indexes for common queries
aiModelSchema.index({ modelName: 1, organization: 1 });
aiModelSchema.index({ globalRankPosition: 1 });
aiModelSchema.index({ overallBenchmarkScore: -1 });
aiModelSchema.index({ modelType: 1, openSource: 1 });

const AIModel = mongoose.model('AIModel', aiModelSchema);

export default AIModel;
