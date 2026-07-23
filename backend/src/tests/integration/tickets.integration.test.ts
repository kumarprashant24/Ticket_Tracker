import request from 'supertest';
import { TicketStatus } from '@prisma/client';
import { createApp } from '../../app';
import { prisma } from '../../database/prisma';

const app = createApp();

describe('Tickets API integration', () => {
  let userId: number;

  beforeAll(async () => {
    const user = await prisma.user.findFirst();
    if (!user) {
      throw new Error('Seed users required. Run prisma db seed.');
    }
    userId = user.id;
  });

  afterEach(async () => {
    await prisma.comment.deleteMany({
      where: { ticket: { title: { startsWith: 'TEST-' } } },
    });
    await prisma.ticket.deleteMany({
      where: { title: { startsWith: 'TEST-' } },
    });
  });

  it('creates a ticket', async () => {
    const res = await request(app).post('/api/tickets').send({
      title: 'TEST-Create ticket',
      description: 'Integration test create',
      priority: 'HIGH',
      status: 'OPEN',
      createdBy: userId,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('TEST-Create ticket');
    expect(res.body.data.status).toBe('OPEN');
  });

  it('updates a ticket', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'TEST-Update ticket',
      description: 'Before update',
      priority: 'LOW',
      status: 'OPEN',
      createdBy: userId,
    });

    const id = created.body.data.id;

    const res = await request(app).put(`/api/tickets/${id}`).send({
      title: 'TEST-Update ticket',
      description: 'After update',
      priority: 'URGENT',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.priority).toBe('URGENT');
    expect(res.body.data.description).toBe('After update');
  });

  it('follows valid status state machine', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'TEST-Status flow',
      description: 'Status machine',
      priority: 'MEDIUM',
      status: 'OPEN',
      createdBy: userId,
    });

    const id = created.body.data.id;

    const toProgress = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: TicketStatus.IN_PROGRESS });
    expect(toProgress.status).toBe(200);

    const toResolved = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: TicketStatus.RESOLVED });
    expect(toResolved.status).toBe(200);

    const toClosed = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: TicketStatus.CLOSED });
    expect(toClosed.status).toBe(200);
    expect(toClosed.body.data.status).toBe('CLOSED');
  });

  it('rejects invalid status transition', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'TEST-Invalid status',
      description: 'Invalid transition',
      priority: 'LOW',
      status: 'OPEN',
      createdBy: userId,
    });

    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: TicketStatus.CLOSED });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('adds a comment to a ticket', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'TEST-Comment ticket',
      description: 'Comment test',
      priority: 'LOW',
      status: 'OPEN',
      createdBy: userId,
    });

    const id = created.body.data.id;

    const res = await request(app).post(`/api/tickets/${id}/comments`).send({
      message: 'TEST comment message',
      createdBy: userId,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.message).toBe('TEST comment message');

    const detail = await request(app).get(`/api/tickets/${id}`);
    expect(detail.body.data.comments.length).toBeGreaterThanOrEqual(1);
  });

  it('searches tickets by title', async () => {
    await request(app).post('/api/tickets').send({
      title: 'TEST-Search unique keyword xyzzy',
      description: 'Search test',
      priority: 'LOW',
      status: 'OPEN',
      createdBy: userId,
    });

    const res = await request(app).get('/api/tickets').query({ search: 'xyzzy' });

    expect(res.status).toBe(200);
    expect(res.body.data.items.some((t: { title: string }) => t.title.includes('xyzzy'))).toBe(
      true,
    );
  });

  it('filters tickets by status', async () => {
    await request(app).post('/api/tickets').send({
      title: 'TEST-Filter status',
      description: 'Filter test',
      priority: 'LOW',
      status: 'OPEN',
      createdBy: userId,
    });

    const res = await request(app).get('/api/tickets').query({ status: 'OPEN' });

    expect(res.status).toBe(200);
    expect(res.body.data.items.every((t: { status: string }) => t.status === 'OPEN')).toBe(true);
  });
});
