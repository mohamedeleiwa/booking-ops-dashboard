import { describe, expect, it } from 'vitest';
import { bookings, customers, services } from '../data/seed';
import { bookingValue, computeStats, filterBookings, formatEUR, nextStatuses } from './utils';

describe('bookingValue', () => {
  it('multiplies service price by guests', () => {
    const chef = bookings.find((b) => b.id === 'bk-4')!;
    expect(bookingValue(chef, services)).toBe(79 * 4);
  });
  it('returns 0 for unknown service', () => {
    expect(bookingValue({ ...bookings[0], serviceId: 'nope' }, services)).toBe(0);
  });
});

describe('computeStats', () => {
  it('counts statuses and pipeline revenue', () => {
    const stats = computeStats(bookings, services);
    expect(stats.totalBookings).toBe(bookings.length);
    expect(stats.pending).toBe(bookings.filter((b) => b.status === 'pending').length);
    expect(stats.revenuePipeline).toBeGreaterThan(0);
    expect(stats.occupancy).toBeGreaterThanOrEqual(0);
    expect(stats.occupancy).toBeLessThanOrEqual(100);
  });
});

describe('filterBookings', () => {
  it('filters by status and search query', () => {
    const pending = filterBookings(bookings, { query: '', status: 'pending', serviceId: 'all', date: '' }, customers, services);
    expect(pending.every((b) => b.status === 'pending')).toBe(true);
    const lena = filterBookings(bookings, { query: 'lena', status: 'all', serviceId: 'all', date: '' }, customers, services);
    expect(lena.length).toBeGreaterThan(0);
    expect(lena.every((b) => b.customerId === 'cus-1')).toBe(true);
  });
  it('filters by date and service', () => {
    const result = filterBookings(bookings, { query: '', status: 'all', serviceId: 'svc-chef', date: '2026-12-23' }, customers, services);
    expect(result.map((b) => b.id)).toEqual(['bk-4']);
  });
});

describe('workflow + formatting', () => {
  it('defines allowed status transitions', () => {
    expect(nextStatuses('pending')).toContain('confirmed');
    expect(nextStatuses('completed')).toEqual([]);
  });
  it('formats EUR', () => {
    expect(formatEUR(1200)).toContain('1.200');
  });
});
