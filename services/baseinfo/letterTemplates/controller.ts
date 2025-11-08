import { Request, Response } from 'express';
import { LetterTemplate } from '../../../types';

let letterTemplates: LetterTemplate[] = [
  {
    id: 1,
    name: 'قالب نامه اداری',
    fileName: 'official_letter.docx',
    templateBody: 'base64_content_here'
  },
  {
    id: 2,
    name: 'قالب قرارداد',
    fileName: 'contract_template.docx',
    templateBody: 'base64_content_here'
  }
];

export const getLetterTemplates = (req: Request, res: Response) => {
  res.json(letterTemplates);
};

export const addLetterTemplate = (req: Request, res: Response) => {
  const { name, fileName, templateBody } = req.body;
  
  if (!name || !fileName || !templateBody) {
    return res.status(400).json({ error: 'Name, fileName, and templateBody are required' });
  }

  const newTemplate: LetterTemplate = {
    id: Math.max(...letterTemplates.map(t => t.id), 0) + 1,
    name,
    fileName,
    templateBody
  };

  letterTemplates.push(newTemplate);
  res.json(letterTemplates);
};

export const deleteLetterTemplate = (req: Request, res: Response) => {
  const { id } = req.params;
  const templateId = parseInt(id);

  if (isNaN(templateId)) {
    return res.status(400).json({ error: 'Invalid template ID' });
  }

  letterTemplates = letterTemplates.filter(t => t.id !== templateId);
  res.json(letterTemplates);
};