import { model, Schema, connect, Types } from 'mongoose';
import { Translation, TranslationId, TranslationStep } from '@/domain/translation.entity';
import { TranslationRepository } from '@/application/repositories/translation.repository';
import { config } from '@/config';

const translationStepSchema = new Schema<TranslationStep>({
  persona: { type: String, required: true },
  model: { type: String, required: true },
  input: { type: String, required: true },
  output: { type: String, required: true },
  timestamp: { type: Date, required: true },
}, { _id: false });

const translationSchema = new Schema<Translation>({
  _id: { type: Schema.Types.ObjectId, default: () => new Types.ObjectId(), alias: 'id' },
  originalText: { type: String, required: true },
  status: { type: String, required: true, enum: ['pending', 'processing', 'completed', 'failed'] },
  pipeline: [translationStepSchema],
  result: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const TranslationModel = model<Translation>('Translation', translationSchema);

export class MongoTranslationRepository implements TranslationRepository {
  constructor() {
    connect(config.MONGO_URI).then(() => console.log('MongoDB connected successfully.'));
  }

  async save(translation: Translation): Promise<void> {
    await TranslationModel.findByIdAndUpdate(translation.id, translation, { upsert: true, new: true });
  }

  async findById(id: TranslationId): Promise<Translation | null> {
    const doc = await TranslationModel.findById(id).lean();
    if (!doc) return null;
    return new Translation(doc.originalText, doc._id as TranslationId); // Re-constitute domain entity
  }
}
