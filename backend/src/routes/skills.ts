import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { Skill } from '../types';

const router = Router();

const DEFAULT_SKILLS_PATH = '/home/longxia/.config/opencode/skills/anthropics-skills/skills';
const WORKSPACE_SKILLS_PATH = '/home/longxia/.openclaw/workspace/skills';

function getSkillDescription(skillPath: string): string {
  const skillMdPath = path.join(skillPath, 'SKILL.md');
  if (fs.existsSync(skillMdPath)) {
    const content = fs.readFileSync(skillMdPath, 'utf-8');
    const lines = content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('```')) {
        return trimmed.substring(0, 150);
      }
    }
  }
  return 'No description available';
}

function scanSkillsDir(skillsPath: string, source: 'default' | 'workspace'): Skill[] {
  const skills: Skill[] = [];
  
  if (!fs.existsSync(skillsPath)) {
    return skills;
  }

  const entries = fs.readdirSync(skillsPath, { withFileTypes: true });
  
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const skillPath = path.join(skillsPath, entry.name);
      const description = getSkillDescription(skillPath);
      
      skills.push({
        name: entry.name,
        path: skillPath,
        description,
        source,
        location: skillsPath
      });
    }
  }
  
  return skills;
}

router.get('/', (_req: Request, res: Response) => {
  const defaultSkills = scanSkillsDir(DEFAULT_SKILLS_PATH, 'default');
  const workspaceSkills = scanSkillsDir(WORKSPACE_SKILLS_PATH, 'workspace');
  
  const allSkills = [...defaultSkills, ...workspaceSkills];
  
  res.json({
    total: allSkills.length,
    skills: allSkills
  });
});

router.get('/:name', (req: Request, res: Response) => {
  const { name } = req.params;
  
  const defaultSkillPath = path.join(DEFAULT_SKILLS_PATH, name);
  const workspaceSkillPath = path.join(WORKSPACE_SKILLS_PATH, name);
  
  let skillPath: string | null = null;
  let source: 'default' | 'workspace' | null = null;
  
  if (fs.existsSync(defaultSkillPath)) {
    skillPath = defaultSkillPath;
    source = 'default';
  } else if (fs.existsSync(workspaceSkillPath)) {
    skillPath = workspaceSkillPath;
    source = 'workspace';
  }
  
  if (!skillPath || !source) {
    return res.status(404).json({ error: 'Skill not found' });
  }
  
  const skillMdPath = path.join(skillPath, 'SKILL.md');
  let fullContent = '';
  
  if (fs.existsSync(skillMdPath)) {
    fullContent = fs.readFileSync(skillMdPath, 'utf-8');
  }
  
  res.json({
    name,
    path: skillPath,
    source,
    description: getSkillDescription(skillPath),
    content: fullContent
  });
});

export { router as skillsRouter };
