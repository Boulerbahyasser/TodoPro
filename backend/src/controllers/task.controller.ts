import { Request, Response } from 'express';
import prisma from '../utils/prisma.js';
import { z } from 'zod';

const taskSchema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    status: z.enum(['TODO', 'DOING', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    dueDate: z.string().optional().transform((val) => val ? new Date(val) : undefined),
    tags: z.array(z.string()).optional(),
});

export const createTask = async (req: any, res: Response) => {
    const data = taskSchema.parse(req.body);
    const task = await prisma.task.create({
        data: {
            ...data,
            userId: req.userId,
        },
    });
    res.status(201).json(task);
};

export const getTasks = async (req: any, res: Response) => {
    const { q, status, priority, tag, due, sort, order, page = '1', limit = '10' } = req.query;

    const where: any = { userId: req.userId };

    if (q) {
        where.OR = [
            { title: { contains: String(q), mode: 'insensitive' } },
            { description: { contains: String(q), mode: 'insensitive' } },
        ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (tag) where.tags = { has: String(tag) };

    if (due) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(today);
        endOfWeek.setDate(today.getDate() + 7);

        if (due === 'today') {
            where.dueDate = {
                gte: today,
                lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
            };
        } else if (due === 'week') {
            where.dueDate = { gte: today, lte: endOfWeek };
        } else if (due === 'overdue') {
            where.dueDate = { lt: today };
        }
    }

    const orderBy: any = {};
    if (sort) {
        orderBy[String(sort)] = order === 'desc' ? 'desc' : 'asc';
    } else {
        orderBy.createdAt = 'desc';
    }

    const take = Number(limit);
    const skip = (Number(page) - 1) * take;

    const [tasks, total] = await Promise.all([
        prisma.task.findMany({ where, orderBy, take, skip }),
        prisma.task.count({ where }),
    ]);

    res.json({
        tasks,
        pagination: {
            total,
            page: Number(page),
            limit: take,
            totalPages: Math.ceil(total / take),
        },
    });
};

export const getTask = async (req: any, res: Response) => {
    const task = await prisma.task.findFirst({
        where: { id: req.params.id, userId: req.userId },
    });

    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
};

export const updateTask = async (req: any, res: Response) => {
    const data = taskSchema.partial().parse(req.body);

    const existingTask = await prisma.task.findFirst({
        where: { id: req.params.id, userId: req.userId },
    });

    if (!existingTask) return res.status(404).json({ error: 'Task not found' });

    const task = await prisma.task.update({
        where: { id: req.params.id },
        data,
    });

    res.json(task);
};

export const deleteTask = async (req: any, res: Response) => {
    const existingTask = await prisma.task.findFirst({
        where: { id: req.params.id, userId: req.userId },
    });

    if (!existingTask) return res.status(404).json({ error: 'Task not found' });

    await prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).send();
};
