import { PrismaClient, Role, MembershipStatus, BookingStatus, PaymentStatus, SubscriptionStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Clean existing data
  await prisma.membershipRenewal.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.subscription.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.attendanceHistory.deleteMany()
  await prisma.class.deleteMany()
  await prisma.staffMember.deleteMany()
  await prisma.gymMember.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.gym.deleteMany()
  await prisma.userAccount.deleteMany()

  console.log('Database cleaned')

  // Create demo gym owner
  const passwordHash = await bcrypt.hash('DemoPass123!', 12)

  const owner = await prisma.userAccount.create({
    data: {
      email: 'rajesh@ironparadise.com',
      passwordHash,
      name: 'Rajesh Sharma',
      role: Role.GYM_OWNER,
      emailVerified: true,
    },
  })

  // Create gym with trial
  const trialStartDate = new Date()
  const trialEndDate = new Date(trialStartDate.getTime() + 14 * 24 * 60 * 60 * 1000)

  const gym = await prisma.gym.create({
    data: {
      name: 'Iron Paradise Gym',
      ownerId: owner.id,
      plan: 'professional',
      planPrice: 2999,
      trialStartDate,
      trialEndDate,
      trialDaysRemaining: 14,
      subscriptionStatus: SubscriptionStatus.TRIAL_ACTIVE,
      users: { connect: { id: owner.id } },
    },
  })

  console.log('Created gym:', gym.name)

  // Create staff members
  const staff = await prisma.staffMember.createMany({
    data: [
      { gymId: gym.id, name: 'Amit Kumar', email: 'amit@ironparadise.com', phone: '+91 98765 11111', role: Role.GYM_MANAGER, workingHours: 'Mon-Fri 9AM-6PM' },
      { gymId: gym.id, name: 'Priya Singh', email: 'priya@ironparadise.com', phone: '+91 98765 22222', role: Role.TRAINER, workingHours: 'Mon-Sat 6AM-10AM, 5PM-9PM' },
      { gymId: gym.id, name: 'Vikram Patel', email: 'vikram@ironparadise.com', phone: '+91 98765 33333', role: Role.TRAINER, workingHours: 'Mon-Sat 7AM-11AM, 4PM-8PM' },
      { gymId: gym.id, name: 'Sunita Joshi', email: 'sunita@ironparadise.com', phone: '+91 98765 44444', role: Role.RECEPTIONIST, workingHours: 'Mon-Sat 8AM-5PM' },
    ],
  })

  console.log('Created staff:', staff.count)

  // Create members
  const members = await prisma.gymMember.createMany({
    data: [
      { gymId: gym.id, name: 'Priya Sharma', email: 'priya.sharma@email.com', phone: '+91 98111 22222', membershipType: 'Monthly', membershipStartDate: new Date('2026-11-01'), membershipExpiryDate: new Date('2026-12-01'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', notes: 'Prefers morning sessions' },
      { gymId: gym.id, name: 'Rahul Gupta', email: 'rahul.gupta@email.com', phone: '+91 98222 33333', membershipType: 'Quarterly', membershipStartDate: new Date('2026-10-01'), membershipExpiryDate: new Date('2026-12-31'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', trainerId: (await prisma.staffMember.findFirst({ where: { gymId: gym.id, role: Role.TRAINER } }))?.id || null, notes: 'Strength training focus' },
      { gymId: gym.id, name: 'Anjali Mehta', email: 'anjali.mehta@email.com', phone: '+91 98333 44444', membershipType: 'Monthly', membershipStartDate: new Date('2026-11-15'), membershipExpiryDate: new Date('2026-12-15'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', notes: 'Yoga enthusiast' },
      { gymId: gym.id, name: 'Karan Malhotra', email: 'karan.malhotra@email.com', phone: '+91 98444 55555', membershipType: 'Annual', membershipStartDate: new Date('2026-06-01'), membershipExpiryDate: new Date('2026-12-20'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', trainerId: (await prisma.staffMember.findFirst({ where: { gymId: gym.id, role: Role.TRAINER } }))?.id || null, notes: 'Bodybuilding competitor' },
      { gymId: gym.id, name: 'Sneha Reddy', email: 'sneha.reddy@email.com', phone: '+91 98555 66666', membershipType: 'Monthly', membershipStartDate: new Date('2026-11-20'), membershipExpiryDate: new Date('2026-11-25'), membershipStatus: MembershipStatus.EXPIRED, paymentStatus: 'PENDING', notes: 'Membership expired - needs renewal' },
      { gymId: gym.id, name: 'Arjun Nair', email: 'arjun.nair@email.com', phone: '+91 98666 77777', membershipType: 'Monthly', membershipStartDate: new Date('2026-11-10'), membershipExpiryDate: new Date('2026-12-10'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', notes: 'CrossFit enthusiast' },
      { gymId: gym.id, name: 'Meera Iyer', email: 'meera.iyer@email.com', phone: '+91 98777 88888', membershipType: 'Quarterly', membershipStartDate: new Date('2026-09-01'), membershipExpiryDate: new Date('2026-12-05'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', notes: 'Regular attendee' },
      { gymId: gym.id, name: 'Vivek Joshi', email: 'vivek.joshi@email.com', phone: '+91 98888 99999', membershipType: 'Monthly', membershipStartDate: new Date('2026-11-25'), membershipExpiryDate: new Date('2026-12-25'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', trainerId: (await prisma.staffMember.findFirst({ where: { gymId: gym.id, role: Role.TRAINER } }))?.id || null, notes: 'New member - personal training' },
      { gymId: gym.id, name: 'Pooja Agarwal', email: 'pooja.agarwal@email.com', phone: '+91 98999 00000', membershipType: 'Monthly', membershipStartDate: new Date('2026-11-05'), membershipExpiryDate: new Date('2026-12-05'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', notes: 'Zumba classes' },
      { gymId: gym.id, name: 'Rohit Verma', email: 'rohit.verma@email.com', phone: '+91 99000 11111', membershipType: 'Annual', membershipStartDate: new Date('2026-01-01'), membershipExpiryDate: new Date('2027-01-01'), membershipStatus: MembershipStatus.ACTIVE, paymentStatus: 'COMPLETED', notes: 'Long-term member' },
    ],
  })

  console.log('Created members:', members.count)

  // Get created members for relationships
  const memberList = await prisma.gymMember.findMany({ where: { gymId: gym.id } })
  const staffList = await prisma.staffMember.findMany({ where: { gymId: gym.id } })
  const trainers = staffList.filter(s => s.role === Role.TRAINER)

  // Create classes
  const classes = await prisma.class.createMany({
    data: [
      { gymId: gym.id, name: 'Morning Yoga', description: 'Gentle flow for all levels', startTime: new Date('2026-12-02T07:00:00'), endTime: new Date('2026-12-02T08:00:00'), capacity: 20 },
      { gymId: gym.id, name: 'HIIT Cardio', description: 'High-intensity interval training', startTime: new Date('2026-12-02T08:30:00'), endTime: new Date('2026-12-02T09:15:00'), capacity: 15 },
      { gymId: gym.id, name: 'Strength Training', description: 'Full body strength workout', startTime: new Date('2026-12-02T18:00:00'), endTime: new Date('2026-12-02T19:00:00'), capacity: 12 },
      { gymId: gym.id, name: 'Evening Yoga', description: 'Relaxing end-of-day flow', startTime: new Date('2026-12-02T19:30:00'), endTime: new Date('2026-12-02T20:30:00'), capacity: 18 },
      { gymId: gym.id, name: 'Zumba Dance', description: 'Fun cardio dance workout', startTime: new Date('2026-12-03T18:00:00'), endTime: new Date('2026-12-03T19:00:00'), capacity: 25 },
      { gymId: gym.id, name: 'CrossFit WOD', description: 'Workout of the day', startTime: new Date('2026-12-03T07:00:00'), endTime: new Date('2026-12-03T08:00:00'), capacity: 10 },
      { gymId: gym.id, name: 'Pilates Core', description: 'Core strengthening', startTime: new Date('2026-12-03T10:00:00'), endTime: new Date('2026-12-03T11:00:00'), capacity: 15 },
      { gymId: gym.id, name: 'Body Pump', description: 'Barbell-based strength', startTime: new Date('2026-12-04T18:00:00'), endTime: new Date('2026-12-04T19:00:00'), capacity: 20 },
    ],
  })

  console.log('Created classes:', classes.count)

  // Get created classes
  const classList = await prisma.class.findMany({ where: { gymId: gym.id } })

  // Create bookings
  const bookings = await prisma.booking.createMany({
    data: [
      { gymId: gym.id, classId: classList[0].id, gymMemberId: memberList[0].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[0].id, gymMemberId: memberList[2].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[1].id, gymMemberId: memberList[1].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[2].id, gymMemberId: memberList[3].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[2].id, gymMemberId: memberList[5].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[3].id, gymMemberId: memberList[0].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[4].id, gymMemberId: memberList[8].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[5].id, gymMemberId: memberList[5].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[6].id, gymMemberId: memberList[6].id, status: BookingStatus.CONFIRMED },
      { gymId: gym.id, classId: classList[7].id, gymMemberId: memberList[9].id, status: BookingStatus.CONFIRMED },
    ],
  })

  console.log('Created bookings:', bookings.count)

  // Create payments
  const payments = await prisma.payment.createMany({
    data: [
      { gymId: gym.id, gymMemberId: memberList[0].id, amount: 1999, paymentMethod: 'UPI', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-11-01') },
      { gymId: gym.id, gymMemberId: memberList[1].id, amount: 5499, paymentMethod: 'CARD', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-10-01') },
      { gymId: gym.id, gymMemberId: memberList[2].id, amount: 1999, paymentMethod: 'CASH', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-11-15') },
      { gymId: gym.id, gymMemberId: memberList[3].id, amount: 19999, paymentMethod: 'UPI', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-06-01') },
      { gymId: gym.id, gymMemberId: memberList[5].id, amount: 1999, paymentMethod: 'UPI', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-11-10') },
      { gymId: gym.id, gymMemberId: memberList[6].id, amount: 5499, paymentMethod: 'CARD', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-09-01') },
      { gymId: gym.id, gymMemberId: memberList[7].id, amount: 1999, paymentMethod: 'UPI', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-11-25') },
      { gymId: gym.id, gymMemberId: memberList[8].id, amount: 1999, paymentMethod: 'CASH', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-11-05') },
      { gymId: gym.id, gymMemberId: memberList[9].id, amount: 19999, paymentMethod: 'UPI', status: PaymentStatus.COMPLETED, transactionDate: new Date('2026-01-01') },
      { gymId: gym.id, gymMemberId: memberList[4].id, amount: 1999, paymentMethod: 'UPI', status: PaymentStatus.PENDING, transactionDate: new Date('2026-11-20') },
    ],
  })

  console.log('Created payments:', payments.count)

  // Create notifications
  await prisma.notification.createMany({
    data: [
      { gymId: gym.id, title: 'Welcome to FitDesk!', message: 'Your 14-day trial has started. Explore all features.', type: 'INFO' },
      { gymId: gym.id, title: 'Member Expiring Soon', message: 'Sneha Reddy\'s membership expires in 2 days', type: 'WARNING' },
      { gymId: gym.id, title: 'Payment Received', message: '₹1,999 received from Priya Sharma via UPI', type: 'SUCCESS' },
    ],
  })

  console.log('Created notifications')

  // Create audit logs
  await prisma.auditLog.createMany({
    data: [
      { gymId: gym.id, userAccountId: owner.id, action: 'CREATE', resourceType: 'Gym', resourceId: gym.id, details: 'Gym created during onboarding' },
      { gymId: gym.id, userAccountId: owner.id, action: 'CREATE', resourceType: 'Member', resourceId: memberList[0].id, details: 'Added first member' },
      { gymId: gym.id, userAccountId: owner.id, action: 'CREATE', resourceType: 'Class', resourceId: classList[0].id, details: 'Created first class' },
    ],
  })

  console.log('Seed completed successfully!')
  console.log(`
Demo Login:
Email: rajesh@ironparadise.com
Password: DemoPass123!
Gym: Iron Paradise Gym (Professional Plan - 14 day trial)
  `)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })