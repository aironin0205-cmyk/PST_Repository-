import axios from 'axios';
import { EmbeddingService } from '@/application/interfaces/embedding.service';
import { config } from '@/config';
import { AppError } from '@/shared/core/AppError';

export class OpenRouterEmbeddingService implements EmbeddingService {
  async createEmbedding(text: string): Promise<number[]> {
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/embeddings',
        { model: config.OPENROUTER_EMBEDDING_MODEL, input: text },
        { headers: { 'Authorization': `Bearer ${config.OPENROUTER_API_KEY}` } }
      );
      return response.data.data[0].embedding;
    } catch (error) {
      console.error("OpenRouter Embedding Error:", error);
      throw new AppError('Failed to create embedding via OpenRouter.', 500);
    }
  }
}
