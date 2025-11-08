import express from 'express';
import { getLetterTemplates, addLetterTemplate, deleteLetterTemplate } from './controller';

const router = express.Router();

router.get('/letter-templates', getLetterTemplates);
router.post('/letter-templates', addLetterTemplate);
router.delete('/letter-templates/:id', deleteLetterTemplate);

export default router;