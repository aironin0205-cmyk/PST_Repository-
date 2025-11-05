export interface EmbeddingService {
  createEmbedding(text: string): Promise<number[]>;
}
