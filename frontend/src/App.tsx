import { useState, useEffect } from 'react';
import { Skill, Project } from './types';
import { skillsApi, projectsApi, explainApi } from './services/api';

type TabType = 'skills' | 'projects';
type ModalType = 'explain' | 'show' | null;

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('skills');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [skillContent, setSkillContent] = useState<string>('');
  const [explanation, setExplanation] = useState<string>('');
  const [modalType, setModalType] = useState<ModalType>(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [skillFilter, setSkillFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [skillsRes, projectsRes] = await Promise.all([
        skillsApi.getAll(),
        projectsApi.getAll()
      ]);
      setSkills(skillsRes.skills);
      setProjects(projectsRes.projects);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
    setLoading(false);
  }

  async function handleShow(skill: Skill) {
    setSelectedSkill(skill);
    setModalType('show');
    setLoadingContent(true);
    setSkillContent('');
    
    try {
      const result = await skillsApi.getByName(skill.name);
      setSkillContent(result.content || '无内容');
    } catch (error) {
      console.error('Show error:', error);
      setSkillContent('加载失败，请稍后重试。');
    } finally {
      setLoadingContent(false);
    }
  }

  async function handleExplain(skill: Skill) {
    setSelectedSkill(skill);
    setModalType('explain');
    setLoadingContent(true);
    setExplanation('');
    
    try {
      const result = await explainApi.explain({
        skillName: skill.name,
        skillPath: skill.path
      });
      setExplanation(result.explanation || '解释生成完成');
    } catch (error) {
      console.error('Explain error:', error);
      setExplanation('解释生成失败，请稍后重试。');
    } finally {
      setLoadingContent(false);
    }
  }

  function closeModal() {
    setSelectedSkill(null);
    setModalType(null);
    setExplanation('');
    setSkillContent('');
  }

  const filteredSkills = skills.filter(skill => {
    const matchesSearch = skill.name.toLowerCase().includes(skillFilter.toLowerCase()) ||
                          skill.description.toLowerCase().includes(skillFilter.toLowerCase());
    const matchesSource = sourceFilter === 'all' || skill.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  const defaultSkills = filteredSkills.filter(s => s.source === 'default');
  const workspaceSkills = filteredSkills.filter(s => s.source === 'workspace');

  return (
    <div className="app">
      <header className="header">
        <h1>⚡ Skill Manager</h1>
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'skills' ? 'active' : ''}`}
            onClick={() => setActiveTab('skills')}
          >
            Skills ({skills.length})
          </button>
          <button
            className={`tab ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            Projects ({projects.length})
          </button>
        </div>
      </header>

      <main className="main">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : activeTab === 'skills' ? (
          <SkillsTab
            defaultSkills={defaultSkills}
            workspaceSkills={workspaceSkills}
            skillFilter={skillFilter}
            sourceFilter={sourceFilter}
            onFilterChange={setSkillFilter}
            onSourceChange={setSourceFilter}
            onExplain={handleExplain}
            onShow={handleShow}
          />
        ) : (
          <ProjectsTab projects={projects} />
        )}
      </main>

      {selectedSkill && modalType && (
        <SkillModal
          skill={selectedSkill}
          modalType={modalType}
          content={modalType === 'show' ? skillContent : explanation}
          loading={loadingContent}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

interface SkillsTabProps {
  defaultSkills: Skill[];
  workspaceSkills: Skill[];
  skillFilter: string;
  sourceFilter: string;
  onFilterChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onExplain: (skill: Skill) => void;
  onShow: (skill: Skill) => void;
}

function SkillsTab({
  defaultSkills,
  workspaceSkills,
  skillFilter,
  sourceFilter,
  onFilterChange,
  onSourceChange,
  onExplain,
  onShow
}: SkillsTabProps) {
  return (
    <>
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="搜索 skills..."
          value={skillFilter}
          onChange={(e) => onFilterChange(e.target.value)}
        />
        <select
          className="filter-select"
          value={sourceFilter}
          onChange={(e) => onSourceChange(e.target.value)}
        >
          <option value="all">全部来源</option>
          <option value="default">默认</option>
          <option value="workspace">工作区</option>
        </select>
      </div>

      {defaultSkills.length > 0 && (
        <>
          <h2 className="section-title">
            默认 Skills
            <span className="count">({defaultSkills.length})</span>
          </h2>
          <div className="skills-grid">
            {defaultSkills.map(skill => (
              <SkillCard
                key={skill.name}
                skill={skill}
                onExplain={onExplain}
                onShow={onShow}
              />
            ))}
          </div>
        </>
      )}

      {workspaceSkills.length > 0 && (
        <>
          <h2 className="section-title">
            工作区 Skills
            <span className="count">({workspaceSkills.length})</span>
          </h2>
          <div className="skills-grid">
            {workspaceSkills.map(skill => (
              <SkillCard
                key={skill.name}
                skill={skill}
                onExplain={onExplain}
                onShow={onShow}
              />
            ))}
          </div>
        </>
      )}

      {defaultSkills.length === 0 && workspaceSkills.length === 0 && (
        <div className="empty-state">没有找到匹配的 Skills</div>
      )}
    </>
  );
}

interface SkillCardProps {
  skill: Skill;
  onExplain: (skill: Skill) => void;
  onShow: (skill: Skill) => void;
}

function SkillCard({ skill, onExplain, onShow }: SkillCardProps) {
  return (
    <div className="skill-card">
      <div className="header-row">
        <span className="skill-name">{skill.name}</span>
        <span className={`skill-source ${skill.source}`}>
          {skill.source === 'default' ? '默认' : '工作区'}
        </span>
      </div>
      <p className="skill-description">{skill.description}</p>
      <div className="skill-actions">
        <button
          className="btn btn-secondary"
          onClick={() => onShow(skill)}
        >
          Show
        </button>
        <button
          className="btn btn-primary"
          onClick={() => onExplain(skill)}
        >
          Explain
        </button>
      </div>
    </div>
  );
}

function ProjectsTab({ projects }: { projects: Project[] }) {
  return (
    <>
      <h2 className="section-title">
        运行中的项目
        <span className="count">({projects.length})</span>
      </h2>
      
      {projects.length === 0 ? (
        <div className="empty-state">暂无运行中的项目</div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      )}
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="project-card">
      <h3 className="project-name">{project.name}</h3>
      {project.frontend && (
        <div className="service-row">
          <div className="service-info">
            <span className={`status-dot ${project.frontend.status}`}></span>
            <span className="service-name">Frontend</span>
          </div>
          <span className="service-port">:{project.frontend.port}</span>
        </div>
      )}
      {project.backend && (
        <div className="service-row">
          <div className="service-info">
            <span className={`status-dot ${project.backend.status}`}></span>
            <span className="service-name">Backend</span>
          </div>
          <span className="service-port">:{project.backend.port}</span>
        </div>
      )}
    </div>
  );
}

interface SkillModalProps {
  skill: Skill;
  modalType: ModalType;
  content: string;
  loading: boolean;
  onClose: () => void;
}

function SkillModal({ skill, modalType, content, loading, onClose }: SkillModalProps) {
  const title = modalType === 'show' ? 'Skill 内容' : 'Skill 解释';
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {skill.name} - {title}
            <span className={`source-tag ${skill.source}`}>
              {skill.source === 'default' ? '默认' : '工作区'}
            </span>
          </h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {loading ? (
            <div className="loading">
              {modalType === 'show' ? '加载中...' : '正在调用 OpenCode 解释此 Skill...'}
            </div>
          ) : content ? (
            <pre className="content-pre">{content}</pre>
          ) : (
            <div className="loading">点击对应按钮查看内容</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
