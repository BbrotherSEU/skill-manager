export interface Skill {
  name: string;
  path: string;
  description: string;
  source: 'default' | 'workspace' | 'project';
  location: string;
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

export interface ExplainRequest {
  skillName: string;
  skillPath: string;
}

export interface ExplainResponse {
  explanation: string;
  skillName: string;
}
