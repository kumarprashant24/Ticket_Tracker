import { PrismaClient, TicketPriority, TicketStatus, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@example.com',
        role: UserRole.ADMIN,
      },
    }),
    prisma.user.upsert({
      where: { email: 'agent1@example.com' },
      update: {},
      create: {
        name: 'Agent One',
        email: 'agent1@example.com',
        role: UserRole.AGENT,
      },
    }),
    prisma.user.upsert({
      where: { email: 'agent2@example.com' },
      update: {},
      create: {
        name: 'Agent Two',
        email: 'agent2@example.com',
        role: UserRole.AGENT,
      },
    }),
  ]);

  const [admin, agent1, agent2] = users;

  const existingTickets = await prisma.ticket.count();
  if (existingTickets === 0) {
    const ticket1 = await prisma.ticket.create({
      data: {
        title: 'Cannot login to portal',
        description: 'User reports HTTP 500 when submitting credentials.',
        priority: TicketPriority.HIGH,
        status: TicketStatus.OPEN,
        createdBy: admin.id,
        assignedTo: agent1.id,
      },
    });

    await prisma.ticket.create({
      data: {
        title: 'Voicemail not syncing',
        description: 'New voicemails do not appear in the desktop app.',
        priority: TicketPriority.MEDIUM,
        status: TicketStatus.IN_PROGRESS,
        createdBy: agent1.id,
        assignedTo: agent2.id,
        comments: {
          create: {
            message: 'Reproduced on Windows client v2.4.',
            createdBy: agent2.id,
          },
        },
      },
    });

    await prisma.ticket.create({
      data: {
        title: 'Billing export timeout',
        description: 'CSV export fails after 60 seconds for large accounts.',
        priority: TicketPriority.URGENT,
        status: TicketStatus.RESOLVED,
        createdBy: admin.id,
        assignedTo: agent1.id,
      },
    });

    await prisma.comment.create({
      data: {
        ticketId: ticket1.id,
        message: 'Escalated to platform team.',
        createdBy: admin.id,
      },
    });
  }

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
