import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as net from 'net';
import { Project } from '../types';

const router = Router();

const PORTS_CONFIG_PATH = '/home/longxia/.config/opencode/ports.json';

function checkPortRunning(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    
    socket.connect(port, '127.0.0.1');
  });
}

async function getProjects(): Promise<Project[]> {
  if (!fs.existsSync(PORTS_CONFIG_PATH)) {
    return [];
  }
  
  const configData = fs.readFileSync(PORTS_CONFIG_PATH, 'utf-8');
  const config = JSON.parse(configData);
  
  const projects: Project[] = [];
  
  for (const proj of config.projects) {
    const frontendStatus = proj.frontend 
      ? await checkPortRunning(proj.frontend.port)
      : false;
    const backendStatus = proj.backend 
      ? await checkPortRunning(proj.backend.port)
      : false;
    
    projects.push({
      name: proj.name,
      path: proj.path,
      frontend: proj.frontend ? {
        port: proj.frontend.port,
        framework: proj.frontend.framework,
        description: proj.frontend.description,
        status: frontendStatus ? 'running' : 'stopped'
      } : undefined,
      backend: proj.backend ? {
        port: proj.backend.port,
        framework: proj.backend.framework,
        description: proj.backend.description,
        status: backendStatus ? 'running' : 'stopped'
      } : undefined
    });
  }
  
  return projects;
}

router.get('/', async (_req: Request, res: Response) => {
  try {
    const projects = await getProjects();
    res.json({
      total: projects.length,
      projects
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

export { router as projectsRouter };
