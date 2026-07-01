import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    connectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Connection', required: true },
    question: { type: String, required: true },
    sql: { type: String, required: true },
    summary: { type: String, required: true },
    chartType: { type: String, enum: ['bar', 'line', 'pie', 'table'], default: 'table' },
    chartConfig: {
      xKey: String,
      yKey: String,
      labelKey: String,
      valueKey: String,
    },
    rowCount: { type: Number, default: 0 },
    columns: [String],
    rows: { type: Array, default: [] },
  },
  { timestamps: true }
);

export const Analysis = mongoose.model('Analysis', analysisSchema);
