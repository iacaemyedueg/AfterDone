
export enum UserRole {
  ADMIN = 'ADMIN',
  GUIDE = 'GUIDE',
  SALES = 'SALES'
}

export enum BookingStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ASSIGNED = 'ASSIGNED'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar?: string;
}

export interface Availability {
  id: string;
  guideId: string;
  startDate: string;
  endDate: string;
  isAssigned: boolean;
  assignedTo?: string;
  isLocked?: boolean;
}

export interface BookingRequest {
  id: string;
  salesId: string;
  guideId: string;
  touristName: string;
  startDate: string;
  endDate: string;
  status: BookingStatus;
  timestamp: string;
}

export interface LogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}
