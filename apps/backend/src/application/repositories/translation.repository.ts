import { Translation, TranslationId } from '@/domain/translation.entity';
export interface TranslationRepository {
  save(translation: Translation): Promise<void>;
  findById(id: TranslationId): Promise<Translation | null>;
}
