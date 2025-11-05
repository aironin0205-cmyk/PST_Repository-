import { Translation } from '@/domain/translation.entity';
import { TranslationPipeline } from '@/domain/translation.pipeline';
import { EmbeddingService } from '../interfaces/embedding.service';
import { LlmService } from '../interfaces/llm.service';
import { VectorService } from '../interfaces/vector.service';
import { TranslationRepository } from '../repositories/translation.repository';

const SIMILARITY_THRESHOLD = 0.95; // Configurable threshold for cache hit

export class TranslateUseCase {
  private readonly translationPipeline: TranslationPipeline;

  constructor(
    private readonly llmService: LlmService,
    private readonly embeddingService: EmbeddingService,
    private readonly vectorService: VectorService,
    private readonly translationRepository: TranslationRepository,
  ) {
    this.translationPipeline = new TranslationPipeline(llmService);
  }

  async execute(text: string): Promise<Translation> {
    const vector = await this.embeddingService.createEmbedding(text);
    const similar = await this.vectorService.query(vector, 1);

    if (similar.length > 0 && similar[0].score > SIMILARITY_THRESHOLD) {
      const cachedTranslation = await this.translationRepository.findById(similar[0].id);
      if (cachedTranslation) {
        return cachedTranslation;
      }
    }

    const newTranslation = new Translation(text);
    await this.translationPipeline.execute(newTranslation);
    await this.translationRepository.save(newTranslation);
    await this.vectorService.upsert(newTranslation.id, vector);

    return newTranslation;
  }
}
