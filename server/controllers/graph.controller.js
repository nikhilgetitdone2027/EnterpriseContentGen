import { createWorkflow } from '../graph/workflow.js';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/index.js';

export const generateContent = async (req, res) => {
    try {
        const { enterpriseId, topic, platform, tone, audience, previousFeedback } = req.body;
        
        if (!enterpriseId || !topic || !platform) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const workflow = createWorkflow();
        const initialState = {
            enterpriseId,
            topic,
            platform,
            tone,
            audience,
            reviewFeedback: previousFeedback || '',
            iterations: 0,
            isApproved: false,
        };

        const result = await workflow.invoke(initialState, { configurable: { thread_id: uuidv4() } });

        const draftId = uuidv4();
        const dbInstance = db.getDb();
        
        const stmt = dbInstance.prepare(`
            INSERT INTO drafts (id, enterprise_id, topic, platform, tone, audience, content, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        stmt.run(
            draftId,
            enterpriseId,
            topic,
            platform,
            tone || 'Professional',
            audience || 'General Audience',
            result.draft,
            'PENDING_HUMAN_REVIEW'
        );
        stmt.finalize();

        res.json({
            message: 'Content generation complete',
            draftId,
            state: result
        });

    } catch (error) {
        console.error('Graph execution error:', error);
        res.status(500).json({ error: 'Failed to generate content' });
    }
};

export const getDraftHistory = (req, res) => {
    const { enterpriseId } = req.params;
    const dbInstance = db.getDb();
    
    dbInstance.all('SELECT * FROM drafts WHERE enterprise_id = ? ORDER BY created_at DESC', [enterpriseId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch history' });
        }
        res.json({ drafts: rows });
    });
};

export const reviewDraft = (req, res) => {
    const { draftId } = req.params;
    const { status, feedback } = req.body; // 'APPROVED' or 'REJECTED'
    
    const dbInstance = db.getDb();
    const stmt = dbInstance.prepare(`UPDATE drafts SET status = ?, feedback = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`);
    
    if (status === 'APPROVED' || status === 'REJECTED') {
        stmt.run(status, feedback || '', draftId, (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to update draft status' });
            }
            res.json({ message: `Draft ${status.toLowerCase()}` });
        });
    } else {
        res.status(400).json({ error: 'Invalid status' });
    }
    stmt.finalize();
};
