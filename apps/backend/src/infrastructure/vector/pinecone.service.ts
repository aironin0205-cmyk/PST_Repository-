import { Pinecone } from '@pinecone-database/pinecone';
import { VectorService, VectorQueryResult } from '@/application/interfaces/vector.service';
import { TranslationId } from '@/domain/translation.entity';
import { config } from '@/config';

export class PineconeService implements VectorService {
  private pinecone: Pinecone;
  private readonly indexName = 'translations'; // Define your index name

  constructor() {
    this.pinecone = new Pinecone({
      apiKey: config.PINECONE_API_KEY,
    });
    // In a real app, you'd ensure the index exists here
  }

  async upsert(id: TranslationId, vector: number[]): Promise<void> {
    const index = this.pinecone.index(this.indexName);
    await index.upsert([{ id: id.toHexString(), values: vector }]);
  }

  async query(vector: number[], topK: number): Promise<VectorQueryResult[]> {
    const index = this.pinecone.index(this.indexName);
    const results = await index.query({ vector, topK });
    return (results.matches || []).map(match => ({
      id: new Types.ObjectId(match.id),
      score: match.score || 0,
    }));
  }
}
