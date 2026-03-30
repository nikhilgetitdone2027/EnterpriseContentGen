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

export const reviewDraft = async (req, res) => {
    const { draftId } = req.params;
    const { status, feedback } = req.body;
    
    if (status !== 'APPROVED' && status !== 'REJECTED') {
        return res.status(400).json({ error: 'Invalid status' });
    }

    const dbInstance = db.getDb();

    if (status === 'APPROVED') {
        const stmt = dbInstance.prepare(`UPDATE drafts SET status = ?, feedback = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`);
        stmt.run(status, feedback || '', draftId, (err) => {
            stmt.finalize();
            if (err) {
                return res.status(500).json({ error: 'Failed to update draft status' });
            }
            res.json({ message: 'Draft approved' });
        });
    } else if (status === 'REJECTED') {
        dbInstance.get('SELECT * FROM drafts WHERE id = ?', [draftId], async (err, row) => {
            if (err || !row) {
                return res.status(404).json({ error: 'Draft not found' });
            }

            try {
                const workflow = createWorkflow();
                const initialState = {
                    enterpriseId: row.enterprise_id,
                    topic: row.topic,
                    platform: row.platform,
                    tone: row.tone,
                    audience: row.audience,
                    reviewFeedback: feedback || '',
                    iterations: 1,
                    isApproved: false,
                };

                const result = await workflow.invoke(initialState, { configurable: { thread_id: uuidv4() } });

                const updateStmt = dbInstance.prepare('UPDATE drafts SET content = ?, status = ?, feedback = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
                updateStmt.run(result.draft, 'PENDING_HUMAN_REVIEW', feedback || '', draftId, (updateErr) => {
                    updateStmt.finalize();
                    if (updateErr) {
                        return res.status(500).json({ error: 'Failed to save reprompted draft' });
                    }
                    res.json({ message: 'Draft rejected and successfully reprompted' });
                });

            } catch (workflowErr) {
                console.error('Graph execution error during reprompt:', workflowErr);
                res.status(500).json({ error: 'Failed to reprompt new content' });
            }
        });
    }
};
