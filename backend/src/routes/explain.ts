import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import Anthropic from '@anthropic-ai/sdk';

const router = Router();

const MINIMAX_MODEL = 'MiniMax-M2.5';
const MINIMAX_BASE_URL = 'https://api.minimaxi.com/anthropic';

const EXPLAIN_SYSTEM_PROMPT = `你是一个专业的技术文档解释专家。请仔细阅读下面的Skill文档内容，然后进行详细解释。

## 你需要解释的内容包括：
1. 这个Skill的名称和用途
2. 主要功能和能力
3. 典型的使用场景
4. 如何使用这个Skill（关键命令或方法）

## 输出要求：
- 用中文回复
- 结构清晰，使用标题和列表
- 解释要详细但简洁
- 重点突出实用信息

---
下面是Skill文档内容：`;

router.post('/', async (req: Request, res: Response) => {
  console.log('[Explain] 收到解释请求');
  
  const apiKey = process.env.MINIMAX_API_KEY;
  if (!apiKey) {
    console.error('[Explain] MINIMAX_API_KEY 未配置');
    return res.status(500).json({ error: 'MINIMAX_API_KEY not configured. Please set the environment variable.' });
  }
  
  try {
    const { skillName, skillPath } = req.body;
    console.log(`[Explain] Skill: ${skillName}, Path: ${skillPath}`);
    
    if (!skillName || !skillPath) {
      return res.status(400).json({ error: 'skillName and skillPath are required' });
    }
    
    if (!fs.existsSync(skillPath)) {
      return res.status(404).json({ error: 'Skill path not found' });
    }
    
    const skillMdPath = path.join(skillPath, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) {
      return res.status(404).json({ error: 'SKILL.md not found' });
    }
    
    const skillContent = fs.readFileSync(skillMdPath, 'utf-8');
    console.log(`[Explain] 读取内容长度: ${skillContent.length} 字符`);
    
    const truncatedContent = skillContent.length > 6000 
      ? skillContent.substring(0, 6000) + '\n\n[内容过长，已截断...]'
      : skillContent;
    
    console.log('[Explain] 开始调用 MiniMax API (Anthropic SDK)...');
    
    const client = new Anthropic({
      apiKey: apiKey,
      baseURL: MINIMAX_BASE_URL
    });
    
    const message = await client.messages.create({
      model: MINIMAX_MODEL,
      max_tokens: 4096,
      system: EXPLAIN_SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: [{ type: 'text', text: truncatedContent }] }
      ]
    });
    
    let explanation = '';
    for (const block of message.content) {
      if (block.type === 'text') {
        explanation += block.text;
      }
    }
    
    if (!explanation) {
      explanation = '解释生成失败';
    }
    
    console.log(`[Explain] API返回结果长度: ${explanation.length} 字符`);
    
    res.json({
      skillName,
      explanation
    });
  } catch (error: any) {
    console.error('[Explain] 错误:', error.message);
    res.status(500).json({ error: 'Failed to explain skill: ' + error.message });
  }
});

export { router as explainRouter };
