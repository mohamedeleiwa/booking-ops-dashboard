import type { Booking, BookingFilters, BookingStatus, Customer, Service } from '../types';

export const formatEUR = (value: number): string =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);

export const formatDate = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
};

export const bookingValue = (booking: Booking, services: Service[]): number => {
  const service = services.find((s) => s.id === booking.serviceId);
  return service ? service.price * Math.max(1, booking.guests) : 0;
};

export interface DashboardStats {
  totalBookings: number;
  pending: number;
  confirmed: number;
  revenuePipeline: number;
  completedRevenue: number;
  occupancy: number;
}

export const computeStats = (bookings: Booking[], services: Service[]): DashboardStats => {
  const active = bookings.filter((b) => b.status !== 'cancelled');
  const pending = bookings.filter((b) => b.status === 'pending').length;
  const confirmed = bookings.filter((b) => b.status === 'confirmed').length;
  const revenuePipeline = active
    .filter((b) => b.status === 'pending' || b.status === 'confirmed')
    .reduce((sum, b) => sum + bookingValue(b, services), 0);
  const completedRevenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + bookingValue(b, services), 0);
  const capacity = services.filter((s) => s.active).reduce((sum, s) => sum + s.capacity, 0);
  const bookedSeats = active.reduce((sum, b) => sum + b.guests, 0);
  return {
    totalBookings: bookings.length,
    pending,
    confirmed,
    revenuePipeline,
    completedRevenue,
    occupancy: capacity === 0 ? 0 : Math.min(100, Math.round((bookedSeats / (capacity * 4)) * 100)),
  };
};

export const filterBookings = (
  bookings: Booking[],
  filters: BookingFilters,
  customers: Customer[],
  services: Service[],
): Booking[] => {
  const q = filters.query.trim().toLowerCase();
  return bookings
    .filter((b) => filters.status === 'all' || b.status === filters.status)
    .filter((b) => filters.serviceId === 'all' || b.serviceId === filters.serviceId)
    .filter((b) => !filters.date || b.date === filters.date)
    .filter((b) => {
      if (!q) return true;
      const customer = customers.find((c) => c.id === b.customerId);
      const service = services.find((s) => s.id === b.serviceId);
      return [b.reference, customer?.name, customer?.email, service?.name, b.channel]
        .join(' ')
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
};

export const nextStatuses = (status: BookingStatus): BookingStatus[] => {
  switch (status) {
    case 'pending':
      return ['confirmed', 'cancelled'];
    case 'confirmed':
      return ['completed', 'cancelled'];
    case 'completed':
      return [];
    case 'cancelled':
      return ['pending'];
  }
};

export const initials = (name: string): string =>
  name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
