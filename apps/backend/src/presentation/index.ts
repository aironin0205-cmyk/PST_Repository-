import express from 'express';
import 'express-async-errors';
import helmet from 'helmet';
import cors from 'cors';
import { pino } from 'pino';
import { rateLimit } from 'express-rate-limit';

import { config } from '@/config';
// Infrastructure
import { OpenRouterService } from '@/infrastructure/llm/openRouter.service';
import { OpenRouterEmbeddingService } from '@/infrastructure/embedding/openRouterEmbedding.service';
import { MongoTranslationRepository } from '@/infrastructure/persistence/mongoTranslation.repository';
import { PineconeService } from '@/infrastructure/vector/pinecone.service';
// Application
import { TranslateUseCase } from '@/application/use-cases/translate.usecase';
// Presentation
import { TranslationController } from './http/controllers/translation.controller';
import { createTranslationRouter } from './http/routes/translation.routes';
import { errorHandler } from './http/middleware/errorHandler';

const logger = pino({ level: config.LOG_LEVEL });

const main = async () => {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true }));

  // --- Dependency Injection ---
  const llmService = new OpenRouterService();
  const embeddingService = new OpenRouterEmbeddingService();
  const translationRepository = new MongoTranslationRepository();
  const vectorService = new PineconeService();

  const translateUseCase = new TranslateUseCase(
    llmService,
    embeddingService,
    vectorService,
    translationRepository
  );

  const translationController = new TranslationController(translateUseCase);
  const translationRouter = createTranslationRouter(translationController);

  app.get('/health', (req, res) => res.status(200).send('OK'));
  app.use('/api/v1/translate', translationRouter);
  app.use(errorHandler);

  app.listen(config.PORT, () => {
    logger.info(`Server running on http://localhost:${config.PORT}`);
  });
};

main().catch(err => {
  logger.fatal(err, 'Application failed to start');
  process.exit(1);
});
