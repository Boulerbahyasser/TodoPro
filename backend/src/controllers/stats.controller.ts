import { Response } from 'express';
import prisma from '../utils/prisma.js';

export const getStats = async (req: any, res: Response) => {
    const userId = req.userId;

    const [total, statusCounts, overdue, dueThisWeek] = await Promise.all([
        prisma.task.count({ where: { userId } }),
        prisma.task.groupBy({
            by: ['status'],
            where: { userId },
            _count: true,
        }),
        prisma.task.count({
            where: {
                userId,
                dueDate: { lt: new Date() },
                status: { not: 'DONE' },
            },
        }),
        prisma.task.count({
            where: {
                userId,
                dueDate: {
                    gte: new Date(),
                    lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                },
            },
        }),
    ]);

    res.json({
        total,
        statusCounts,
        overdue,
        dueThisWeek,
    });
};
