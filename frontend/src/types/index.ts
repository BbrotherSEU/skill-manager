export interface Skill {
  name: string;
  path: string;
  description: string;
  source: 'default' | 'workspace' | 'project';
  location: string;
  content?: string;
}

export interface SkillsResponse {
  total: number;
  skills: Skill[];
}

export interface Project {
  name: string;
  path: string;
  frontend?: {
    port: number;
    framework: string;
    description: string;
    status: 'running' | 'stopped';
  };
  backend?: {
    port: number;
    framework: string;
    description: string;
    status: 'running' | 'stopped';
  };
}

export interface ProjectsResponse {
  total: number;
  projects: Project[];
}

export interface ExplainRequest {
  skillName: string;
  skillPath: string;
}

export interface ExplainResponse {
  skillName: string;
  explanation: string;
}
