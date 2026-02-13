import prisma from '../utils/prisma';

export const logAudit = async (action: string, performedBy: string, details: string = '') => {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        performedBy,
        details,
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
};
