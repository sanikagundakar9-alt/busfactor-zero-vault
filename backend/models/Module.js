const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Module/Service name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    criticality: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    maintainers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    busFactorScore: {
      type: Number,
      default: 0,
    },
    riskLevel: {
      type: String,
      enum: ['orphaned', 'critical', 'medium', 'low'],
      default: 'orphaned',
    },
  },
  { timestamps: true }
);

moduleSchema.pre('save', function () {
  const uniqueMaintainers = [
    ...new Set(this.maintainers.map((id) => id.toString())),
  ];
  this.maintainers = uniqueMaintainers;
  this.busFactorScore = uniqueMaintainers.length;

  if (this.busFactorScore === 0) {
    this.riskLevel = 'orphaned';
  } else if (this.busFactorScore === 1) {
    this.riskLevel = 'critical';
  } else if (this.busFactorScore === 2) {
    this.riskLevel = 'medium';
  } else {
    this.riskLevel = 'low';
  }
});

module.exports = mongoose.model('Module', moduleSchema);