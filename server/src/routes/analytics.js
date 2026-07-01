import { Router } from 'express';
import { Connection } from '../models/Connection.js';
import { Analysis } from '../models/Analysis.js';
import { authMiddleware } from '../middleware/auth.js';
import { getSchema, executeReadOnlyQuery } from '../services/dbConnector.js';
import { generateSqlAndInsights, summarizeResults, inferChartFromData } from '../services/aiService.js';

const router = Router();
router.use(authMiddleware);

router.get('/history', async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.userId })
      .populate('connectionId', 'name type database')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ analyses });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/history/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.userId }).populate(
      'connectionId',
      'name type database'
    );
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/ask', async (req, res) => {
  try {
    const { connectionId, question } = req.body;
    if (!connectionId || !question?.trim()) {
      return res.status(400).json({ error: 'connectionId and question are required' });
    }

    const connection = await Connection.findOne({ _id: connectionId, userId: req.userId });
    if (!connection) return res.status(404).json({ error: 'Connection not found' });

    const schema = await getSchema(connection);
    const aiResult = await generateSqlAndInsights({
      question: question.trim(),
      schema,
      dbType: connection.type,
    });

    const queryResult = await executeReadOnlyQuery(connection, aiResult.sql);

    let chartType = aiResult.chartType;
    let chartConfig = aiResult.chartConfig;
    if (chartType === 'table' || !chartConfig?.xKey) {
      const inferred = inferChartFromData(queryResult.rows, queryResult.columns);
      chartType = inferred.chartType;
      chartConfig = inferred.chartConfig;
    }

    const summary = await summarizeResults({
      question: question.trim(),
      sql: aiResult.sql,
      columns: queryResult.columns,
      rows: queryResult.rows,
      priorSummary: aiResult.summary,
    });

    const analysis = await Analysis.create({
      userId: req.userId,
      connectionId,
      question: question.trim(),
      sql: aiResult.sql,
      summary,
      chartType,
      chartConfig,
      rowCount: queryResult.rowCount,
      columns: queryResult.columns,
      rows: queryResult.rows,
    });

    res.json({
      analysis: {
        id: analysis._id,
        question: analysis.question,
        sql: analysis.sql,
        summary: analysis.summary,
        chartType: analysis.chartType,
        chartConfig: analysis.chartConfig,
        columns: queryResult.columns,
        rows: queryResult.rows,
        rowCount: queryResult.rowCount,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
