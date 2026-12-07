export interface GymMember {
  id: string
  gymId: string
  name: string
  email: string
  phone: string
  membershipType: string
  membershipStartDate: Date | string
  membershipExpiryDate: Date | string
  membershipStatus: string
  paymentStatus: string
  trainerId?: string | null
  notes?: string | null
  createdAt?: Date | string
}

export interface StaffMember {
  id: string
  gymId: string
  name: string
  email: string
  phone: string
  role: string
  workingHours?: string | null
}

export interface Class {
  id: string
  gymId: string
  name: string
  description?: string
  startTime: Date | string
  endTime: Date | string
  capacity: number
  trainerId?: string | null
  trainer?: StaffMember | null
  createdAt?: Date | string
}

export interface Booking {
  id: string
  gymId: string
  classId: string
  gymMemberId: string
  status: string
  cancellationReason?: string
  cancelledAt?: Date | string
  createdAt?: Date | string
}

export interface Subscription {
  id: string
  gymId: string
  gymMemberId: string
  plan: string
  planPrice: number
  startDate: Date | string
  endDate: Date | string
  status: string
  renewalDate: Date | string
  createdAt?: Date | string
  updatedAt?: Date | string
}

export interface Payment {
  id: string
  gymId: string
  gymMemberId: string
  amount: number
  paymentMethod: string
  status: string
  transactionDate?: Date | string
}

export interface Notification {
  id: string
  gymId: string
  gymMemberId?: string | null
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt?: Date | string
}

export interface AuditLog {
  id: string
  gymId: string
  userId: string
  action: string
  resourceType: string
  resourceId: string
  details?: string
  createdAt?: Date | string
}

export interface MembershipRenewal {
  id: string
  gymId: string
  gymMemberId: string
  oldExpiryDate: Date | string
  newExpiryDate: Date | string
  renewedAt?: Date | string
}

export interface MembershipPlan {
  id: string
  gymId: string
  planName: string
  duration: string
  price: number
  description?: string
  accessPermissions?: string
  numberOfSessions?: number
  status: string
  createdAt?: Date | string
}

export interface Gym {
  id: string
  name: string
  ownerId: string
  plan: string
  planPrice: number
  trialStartDate?: Date | string
  trialEndDate?: Date | string
  trialDaysRemaining: number
  subscriptionStatus: string
  createdAt?: Date | string
  updatedAt?: Date | string
}
