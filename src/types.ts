export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type ViewKey = 'overview' | 'bookings' | 'services' | 'customers' | 'automation' | 'settings';
export type ThemeMode = 'dark' | 'light';
export type EventKind = 'booking' | 'confirmation' | 'reminder' | 'crm' | 'webhook' | 'payment';

export interface Service {
  id: string;
  name: string;
  category: string;
  durationMin: number;
  price: number;
  capacity: number;
  active: boolean;
  color: string;
  bookingsThisWeek: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  segment: 'New' | 'Returning' | 'VIP';
  visits: number;
  lifetimeValue: number;
  lastVisit: string;
}

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  serviceId: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:mm
  guests: number;
  status: BookingStatus;
  channel: 'Website' | 'Phone' | 'Walk-in' | 'Instagram';
  notes?: string;
  createdAt: string;
}

export interface AutomationEvent {
  id: string;
  kind: EventKind;
  title: string;
  detail: string;
  time: string;
  status: 'delivered' | 'queued' | 'failed';
}

export interface DayStat {
  label: string;
  bookings: number;
  revenue: number;
}

export interface BookingFilters {
  query: string;
  status: BookingStatus | 'all';
  serviceId: string | 'all';
  date: string; // '' = any
}
