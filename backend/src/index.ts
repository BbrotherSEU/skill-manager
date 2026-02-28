import express, { Request, Response } from 'express';
import cors from 'cors';
import { skillsRouter } from './routes/skills';
import { projectsRouter } from './routes/projects';
import { explainRouter } from './routes/explain';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/skills', skillsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/explain', explainRouter);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Skill Manager API running on http://localhost:${PORT}`);
});
