// This remains largely the same, but we add an explicit ID type for clarity
import { Types } from 'mongoose';

export type TranslationId = Types.ObjectId;

export interface TranslationStep {
  persona: string;
  model: string;
  input: string;
  output: string;
  timestamp: Date;
}

export class Translation {
  public id: TranslationId;
  public readonly originalText: string;
  public status: 'pending' | 'processing' | 'completed' | 'failed';
  public pipeline: TranslationStep[];
  public result: string;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(originalText: string, id?: TranslationId) {
    this.id = id || new Types.ObjectId();
    this.originalText = originalText;
    this.status = 'pending';
    this.pipeline = [];
    this.result = '';
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
  // ... methods like addStep, complete, fail remain the same
}
