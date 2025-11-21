import express from 'express';
import AIModel from '../models/AIModel.js';

const router = express.Router();

// GET all models with filtering, sorting, and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      sortBy = 'globalRankPosition',
      order = 'asc',
      modelType,
      organization,
      openSource,
      search,
      minScore,
      maxScore
    } = req.query;

    // Build filter
    const filter = {};
    
    if (modelType) filter.modelType = modelType;
    if (organization) filter.organization = organization;
    if (openSource) filter.openSource = openSource;
    if (search) {
      filter.$or = [
        { modelName: { $regex: search, $options: 'i' } },
        { organization: { $regex: search, $options: 'i' } },
        { specialFeatures: { $regex: search, $options: 'i' } }
      ];
    }
    if (minScore) filter.overallBenchmarkScore = { ...filter.overallBenchmarkScore, $gte: parseFloat(minScore) };
    if (maxScore) filter.overallBenchmarkScore = { ...filter.overallBenchmarkScore, $lte: parseFloat(maxScore) };

    // Build sort
    const sortOrder = order === 'desc' ? -1 : 1;
    const sort = { [sortBy]: sortOrder };

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [models, total] = await Promise.all([
      AIModel.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      AIModel.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: models,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching models:', error);
    res.status(500).json({ error: 'Error fetching models', details: error.message });
  }
});

// GET leaderboard (top models)
router.get('/leaderboard', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    const models = await AIModel.find()
      .sort({ globalRankPosition: 1 })
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Error fetching leaderboard', details: error.message });
  }
});

// GET featured models
router.get('/featured', async (req, res) => {
  try {
    const models = await AIModel.find({ 
      globalRankPosition: { $lte: 10 } 
    })
      .sort({ globalRankPosition: 1 })
      .limit(6)
      .lean();

    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    console.error('Error fetching featured models:', error);
    res.status(500).json({ error: 'Error fetching featured models', details: error.message });
  }
});

// GET model types for filtering
router.get('/types', async (req, res) => {
  try {
    const types = await AIModel.distinct('modelType');
    res.json({
      success: true,
      data: types.filter(Boolean)
    });
  } catch (error) {
    console.error('Error fetching model types:', error);
    res.status(500).json({ error: 'Error fetching model types', details: error.message });
  }
});

// GET organizations for filtering
router.get('/organizations', async (req, res) => {
  try {
    const organizations = await AIModel.distinct('organization');
    res.json({
      success: true,
      data: organizations.filter(Boolean)
    });
  } catch (error) {
    console.error('Error fetching organizations:', error);
    res.status(500).json({ error: 'Error fetching organizations', details: error.message });
  }
});

// GET single model by ID
router.get('/:id', async (req, res) => {
  try {
    const model = await AIModel.findById(req.params.id);
    
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    res.json({
      success: true,
      data: model
    });
  } catch (error) {
    console.error('Error fetching model:', error);
    res.status(500).json({ error: 'Error fetching model', details: error.message });
  }
});

// POST create new model
router.post('/', async (req, res) => {
  try {
    const model = new AIModel(req.body);
    await model.save();
    
    res.status(201).json({
      success: true,
      data: model,
      message: 'Model created successfully'
    });
  } catch (error) {
    console.error('Error creating model:', error);
    res.status(400).json({ error: 'Error creating model', details: error.message });
  }
});

// PUT update model
router.put('/:id', async (req, res) => {
  try {
    const model = await AIModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    res.json({
      success: true,
      data: model,
      message: 'Model updated successfully'
    });
  } catch (error) {
    console.error('Error updating model:', error);
    res.status(400).json({ error: 'Error updating model', details: error.message });
  }
});

// DELETE model
router.delete('/:id', async (req, res) => {
  try {
    const model = await AIModel.findByIdAndDelete(req.params.id);
    
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    res.json({
      success: true,
      message: 'Model deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting model:', error);
    res.status(500).json({ error: 'Error deleting model', details: error.message });
  }
});

// GET statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const [
      totalModels,
      openSourceCount,
      modelTypes,
      avgBenchmarkScore
    ] = await Promise.all([
      AIModel.countDocuments(),
      AIModel.countDocuments({ openSource: 'Yes' }),
      AIModel.aggregate([
        { $group: { _id: '$modelType', count: { $sum: 1 } } }
      ]),
      AIModel.aggregate([
        { $group: { _id: null, avgScore: { $avg: '$overallBenchmarkScore' } } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalModels,
        openSourceCount,
        proprietaryCount: totalModels - openSourceCount,
        modelTypes: modelTypes.map(t => ({ type: t._id, count: t.count })),
        avgBenchmarkScore: avgBenchmarkScore[0]?.avgScore || 0
      }
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Error fetching statistics', details: error.message });
  }
});

// GET pricing data for models with pricing information
router.get('/pricing', async (req, res) => {
  try {
    // Fetch models that have pricing information
    const models = await AIModel.find({
      $or: [
        { inputPrice: { $exists: true, $ne: null, $ne: '' } },
        { outputPrice: { $exists: true, $ne: null, $ne: '' } }
      ]
    })
      .select('modelName organization inputPrice outputPrice modelType openSource license')
      .sort({ inputPrice: 1 })
      .lean();

    const pricingData = models.map(model => ({
      modelName: model.modelName,
      organization: model.organization,
      inputPrice: model.inputPrice || 'N/A',
      outputPrice: model.outputPrice || 'N/A',
      modelType: model.modelType || 'Text',
      openSource: model.openSource === 'Yes',
      license: model.license || 'Proprietary',
    }));

    res.json({
      success: true,
      data: pricingData
    });
  } catch (error) {
    console.error('Error fetching pricing data:', error);
    res.status(500).json({ error: 'Error fetching pricing data', details: error.message });
  }
});

export default router;
