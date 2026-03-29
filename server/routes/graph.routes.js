import express from 'express';
import { generateContent, getDraftHistory, reviewDraft } from '../controllers/graph.controller.js';

const router = express.Router();

router.post('/generate', generateContent);
router.get('/history/:enterpriseId', getDraftHistory);
router.post('/draft/:draftId/review', reviewDraft);

export default router;
