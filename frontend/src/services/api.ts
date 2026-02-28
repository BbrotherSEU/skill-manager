import { SkillsResponse, ProjectsResponse, ExplainResponse, ExplainRequest } from '../types';

const API_BASE = '/api';

export const skillsApi = {
  getAll: async (): Promise<SkillsResponse> => {
    const res = await fetch(`${API_BASE}/skills`);
    return res.json();
  },
  
  getByName: async (name: string): Promise<any> => {
    const res = await fetch(`${API_BASE}/skills/${name}`);
    return res.json();
  }
};

export const projectsApi = {
  getAll: async (): Promise<ProjectsResponse> => {
    const res = await fetch(`${API_BASE}/projects`);
    return res.json();
  }
};

export const explainApi = {
  explain: async (data: ExplainRequest): Promise<ExplainResponse> => {
    const res = await fetch(`${API_BASE}/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  }
};
