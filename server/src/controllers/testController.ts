import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const getTests = async (req: Request, res: Response) => {
  try {
    const tests = await prisma.test.findMany();
    res.json(tests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tests' });
  }
};

const createTest = async (req: Request, res: Response) => {
  try {
    const { name, price, preparation, turnaroundTime } = req.body;
    const test = await prisma.test.create({
      data: {
        name,
        price,
        preparation,
        turnaroundTime,
      },
    });
    res.status(201).json(test);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create test' });
  }
};

const updateTest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, price, preparation, turnaroundTime } = req.body;
    const test = await prisma.test.update({
      where: { id },
      data: {
        name,
        price,
        preparation,
        turnaroundTime,
      },
    });
    res.json(test);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update test' });
  }
};

const deleteTest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.test.delete({ where: { id } });
    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete test' });
  }
};

export { getTests, createTest, updateTest, deleteTest };
