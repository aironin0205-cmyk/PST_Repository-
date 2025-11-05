import { TranslationId } from '@/domain/translation.entity';
export interface VectorQueryResult {
  id: TranslationId;
  score: number;
}
export interface VectorService {
  upsert(id: TranslationId, vector: number[]): Promise<void>;
  query(vector: number[], topK: number): Promise<VectorQueryResult[]>;
}
