import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'express-async-errors';
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import statsRoutes from './routes/stats.routes.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/stats', statsRoutes);
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});
// Middleware for global error handling
app.use((err, req, res, next) => {
    if (err instanceof Error && err.name === 'ZodError') {
        return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    console.error(err.stack);
    res.status(500).json({ error: err.message || 'Something went wrong!' });
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map