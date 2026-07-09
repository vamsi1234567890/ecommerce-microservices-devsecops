const mongoose = require('mongoose');

const idempotencySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    requestHash: { type: String, required: true },
    response: { type: mongoose.Schema.Types.Mixed, required: true },
    statusCode: { type: Number, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

function getIdempotencyModel(name = 'IdempotencyKey') {
  return mongoose.models[name] || mongoose.model(name, idempotencySchema);
}

function createMongooseIdempotencyStore(model = getIdempotencyModel()) {
  return {
    findByKey: (key) => model.findOne({ key }).lean(),
    save: (record) => model.create(record),
  };
}

module.exports = { idempotencySchema, getIdempotencyModel, createMongooseIdempotencyStore };
