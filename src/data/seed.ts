import type { AutomationEvent, Booking, Customer, DayStat, Service } from '../types';

export const services: Service[] = [
  { id: 'svc-cut', name: 'Signature-Haarschnitt', category: 'Salon', durationMin: 45, price: 39, capacity: 4, active: true, color: '#7c5cff', bookingsThisWeek: 38 },
  { id: 'svc-color', name: 'Balayage-Färbung', category: 'Salon', durationMin: 120, price: 129, capacity: 2, active: true, color: '#ff5ca8', bookingsThisWeek: 17 },
  { id: 'svc-skin', name: 'Hautberatung', category: 'Praxis', durationMin: 30, price: 25, capacity: 3, active: true, color: '#00d4ff', bookingsThisWeek: 24 },
  { id: 'svc-chef', name: "Chef's-Table-Erlebnis", category: 'Restaurant', durationMin: 90, price: 79, capacity: 8, active: true, color: '#00ffa3', bookingsThisWeek: 21 },
  { id: 'svc-massage', name: 'Tiefengewebsmassage', category: 'Wellness', durationMin: 60, price: 69, capacity: 2, active: true, color: '#ffb020', bookingsThisWeek: 19 },
  { id: 'svc-nails', name: 'Gel-Nagelstudio', category: 'Salon', durationMin: 60, price: 49, capacity: 3, active: false, color: '#b8ff5c', bookingsThisWeek: 0 },
];

export const customers: Customer[] = [
  { id: 'cus-1', name: 'Lena Hoffmann', email: 'lena@example.com', phone: '+49 170 000 1001', segment: 'VIP', visits: 14, lifetimeValue: 1240, lastVisit: '2026-12-20' },
  { id: 'cus-2', name: 'Omar Haddad', email: 'omar@example.com', phone: '+49 170 000 1002', segment: 'Returning', visits: 6, lifetimeValue: 420, lastVisit: '2026-12-18' },
  { id: 'cus-3', name: 'Mia Schneider', email: 'mia@example.com', phone: '+49 170 000 1003', segment: 'Returning', visits: 8, lifetimeValue: 690, lastVisit: '2026-12-21' },
  { id: 'cus-4', name: 'Jonas Weber', email: 'jonas@example.com', phone: '+49 170 000 1004', segment: 'New', visits: 1, lifetimeValue: 39, lastVisit: '2026-12-22' },
  { id: 'cus-5', name: 'Sara Klein', email: 'sara@example.com', phone: '+49 170 000 1005', segment: 'VIP', visits: 19, lifetimeValue: 1875, lastVisit: '2026-12-19' },
  { id: 'cus-6', name: 'David Fischer', email: 'david@example.com', phone: '+49 170 000 1006', segment: 'Returning', visits: 5, lifetimeValue: 355, lastVisit: '2026-12-17' },
  { id: 'cus-7', name: 'Nour El Din', email: 'nour@example.com', phone: '+49 170 000 1007', segment: 'New', visits: 2, lifetimeValue: 148, lastVisit: '2026-12-22' },
  { id: 'cus-8', name: 'Emma Braun', email: 'emma@example.com', phone: '+49 170 000 1008', segment: 'Returning', visits: 7, lifetimeValue: 512, lastVisit: '2026-12-16' },
];

const b = (
  id: string, reference: string, customerId: string, serviceId: string,
  date: string, time: string, guests: number, status: Booking['status'],
  channel: Booking['channel'], notes?: string,
): Booking => ({ id, reference, customerId, serviceId, date, time, guests, status, channel, notes, createdAt: '2026-12-22T09:00:00' });

export const bookings: Booking[] = [
  b('bk-1', 'MO-8F42K', 'cus-1', 'svc-color', '2026-12-23', '10:00', 1, 'confirmed', 'Website', 'Bevorzugt einen ruhigen Eckplatz.'),
  b('bk-2', 'MO-8F51A', 'cus-2', 'svc-cut', '2026-12-23', '11:30', 1, 'pending', 'Instagram'),
  b('bk-3', 'MO-8F63Q', 'cus-3', 'svc-skin', '2026-12-23', '13:00', 1, 'confirmed', 'Website'),
  b('bk-4', 'MO-8F70Z', 'cus-5', 'svc-chef', '2026-12-23', '19:00', 4, 'confirmed', 'Phone', 'Jahrestagstisch, wenn möglich am Fenster.'),
  b('bk-5', 'MO-8F88M', 'cus-4', 'svc-cut', '2026-12-24', '09:30', 1, 'pending', 'Website'),
  b('bk-6', 'MO-8F92D', 'cus-7', 'svc-massage', '2026-12-24', '12:00', 2, 'confirmed', 'Website'),
  b('bk-7', 'MO-8G04R', 'cus-6', 'svc-skin', '2026-12-27', '10:30', 1, 'pending', 'Walk-in'),
  b('bk-8', 'MO-8G15T', 'cus-8', 'svc-color', '2026-12-27', '14:00', 1, 'confirmed', 'Website'),
  b('bk-9', 'MO-8G21W', 'cus-1', 'svc-chef', '2026-12-28', '20:00', 2, 'pending', 'Website'),
  b('bk-10', 'MO-8G33E', 'cus-3', 'svc-massage', '2026-12-22', '16:00', 1, 'completed', 'Phone'),
  b('bk-11', 'MO-8G40Y', 'cus-5', 'svc-cut', '2026-12-22', '11:00', 1, 'completed', 'Website'),
  b('bk-12', 'MO-8G52U', 'cus-2', 'svc-skin', '2026-12-21', '15:30', 1, 'cancelled', 'Website', 'Kunde hat telefonisch umgebucht.'),
  b('bk-13', 'MO-8G61I', 'cus-7', 'svc-chef', '2026-12-29', '19:30', 6, 'pending', 'Instagram', 'Gruppenbuchung, Menü bitte vorab bestätigen.'),
  b('bk-14', 'MO-8G77O', 'cus-8', 'svc-cut', '2026-12-29', '10:00', 1, 'confirmed', 'Website'),
];

export const automationEvents: AutomationEvent[] = [
  { id: 'ev-1', kind: 'confirmation', title: 'Bestätigungs-E-Mail gesendet', detail: 'MO-8F42K → Lena Hoffmann', time: 'vor 2 Min.', status: 'delivered' },
  { id: 'ev-2', kind: 'webhook', title: 'Webhook zugestellt', detail: 'reservation.confirmed → n8n-Workflow', time: 'vor 9 Min.', status: 'delivered' },
  { id: 'ev-3', kind: 'reminder', title: 'Erinnerung geplant', detail: 'MO-8F70Z · 24 Std. vor Ankunft', time: 'vor 18 Min.', status: 'queued' },
  { id: 'ev-4', kind: 'crm', title: 'CRM-Kontakt aktualisiert', detail: 'Nour El Din · Segment Neu', time: 'vor 34 Min.', status: 'delivered' },
  { id: 'ev-5', kind: 'payment', title: 'Anzahlungslink erstellt', detail: 'MO-8G61I · 120 € Gruppenanzahlung', time: 'vor 1 Std.', status: 'queued' },
  { id: 'ev-6', kind: 'booking', title: 'Neue Buchung erhalten', detail: 'MO-8G77O · Signature-Haarschnitt', time: 'vor 2 Std.', status: 'delivered' },
];

export const weekStats: DayStat[] = [
  { label: 'Mo', bookings: 14, revenue: 842 },
  { label: 'Di', bookings: 18, revenue: 1105 },
  { label: 'Mi', bookings: 16, revenue: 964 },
  { label: 'Do', bookings: 23, revenue: 1488 },
  { label: 'Fr', bookings: 31, revenue: 2140 },
  { label: 'Sa', bookings: 36, revenue: 2612 },
  { label: 'So', bookings: 27, revenue: 1835 },
];
