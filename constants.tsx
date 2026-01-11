
import { User, UserRole, BookingRequest, BookingStatus } from './types';

export const initialGuides: User[] = [
  { id: 'guide-alex', name: 'Alex Mountain', role: UserRole.GUIDE, email: 'alex@nublatours.com' },
  { id: 'guide-sarah', name: 'Sarah Rivers', role: UserRole.GUIDE, email: 'sarah@nublatours.com' },
  { id: 'guide-elena', name: 'Elena Woods', role: UserRole.GUIDE, email: 'elena@nublatours.com' },
];

export const initialRequests: BookingRequest[] = [];
