export type UserRole = "super_admin" | "gym_owner" | "reception";

export type MembershipStatus = "active" | "expiring" | "expired" | "frozen";
export type PaymentStatus = "paid" | "pending" | "refunded" | "failed";
export type PaymentMethod = "card" | "cash" | "upi" | "bank_transfer";

export interface GymTenant {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  city: string;
  branchesCount: number;
  membersCount: number;
  planName: "Starter" | "Growth" | "Professional" | "Enterprise";
  status: "active" | "inactive" | "trial";
  mrr: number;
  joinedAt: string;
  lastActive: string;
}

export interface SaasPlan {
  id: string;
  name: "Starter" | "Growth" | "Professional" | "Enterprise";
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxBranches: string;
  maxMembers: string;
  recommended?: boolean;
  features: string[];
  activeGyms: number;
}

export interface SupportTicket {
  id: string;
  gymName: string;
  subject: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
  assignee: string;
}

export interface AuditLogItem {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  timestamp: string;
  ip: string;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  capacity: number;
  currentOccupancy: number;
  activeMembers: number;
  monthlyRevenue: number;
  manager: string;
  gateStatus: "online" | "simulated_standby";
}

export interface MembershipPlan {
  id: string;
  name: string;
  category: "Strength & Cardio" | "All-Access VIP" | "Personal Training" | "Classes Only";
  durationDays: number;
  price: number;
  activeSubscribers: number;
  benefits: string[];
  popular?: boolean;
}

export interface Member {
  id: string;
  memberCode: string;
  name: string;
  email: string;
  phone: string;
  branchId: string;
  branchName: string;
  planId: string;
  planName: string;
  status: MembershipStatus;
  joinDate: string;
  expiryDate: string;
  lastCheckIn: string;
  attendanceStreak: number;
  totalVisits: number;
  trainerName: string;
  goal: string;
  weightKg: number;
  bodyFatPct: number;
  pendingBalance: number;
  avatarColor: string;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  branchName: string;
  planName: string;
  checkInTime: string;
  checkOutTime: string | null;
  entryMethod: "QR Scan (Simulated)" | "Reception Desk" | "Gate Pass (Demo)";
  status: "checked_in" | "checked_out";
}

export interface PaymentTransaction {
  id: string;
  invoiceNumber: string;
  memberId: string;
  memberName: string;
  description: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  branchName: string;
}

export interface Trainer {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  branchName: string;
  assignedMembers: number;
  sessionsThisMonth: number;
  rating: number;
  commissionRate: number;
  monthlyCommission: number;
  status: "available" | "in_session" | "off_duty";
  bio: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: "Branch Manager" | "Reception Lead" | "Front Desk" | "Facility Ops";
  branchName: string;
  shift: string;
  email: string;
  permissions: string[];
  status: "active" | "on_leave";
}

export interface FitnessClass {
  id: string;
  title: string;
  category: "HIIT" | "Strength" | "Yoga" | "Spin" | "Mobility";
  trainerName: string;
  branchName: string;
  dayTime: string;
  durationMin: number;
  capacity: number;
  booked: number;
  studio: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: "Chest" | "Back" | "Legs" | "Shoulders" | "Core" | "Conditioning";
  equipment: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  defaultSets: number;
  defaultReps: string;
}

export interface WorkoutPlan {
  id: string;
  title: string;
  goal: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  durationWeeks: number;
  assignedCount: number;
  trainerName: string;
  exercises: string[];
}

export interface DietPlan {
  id: string;
  title: string;
  goal: "Fat Loss" | "Lean Muscle" | "Athletic Performance" | "Maintenance";
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  assignedCount: number;
  meals: { name: string; summary: string; calories: number }[];
}

export interface EquipmentItem {
  id: string;
  name: string;
  zone: string;
  branchName: string;
  description: string;
  imageUrl: string;
  units: number;
  status: "operational" | "maintenance_due" | "out_of_service";
  lastServiced: string;
  utilizationPct: number;
}

export interface PtPackage {
  id: string;
  name: string;
  sessionsCount: number;
  validityDays: number;
  price: number;
  trainerTier: "Senior Coach" | "Elite Master Coach" | "Rehab Specialist";
  activeBuyers: number;
  description: string;
}

export interface PtSession {
  id: string;
  memberName: string;
  memberCode: string;
  trainerName: string;
  branchName: string;
  packageName: string;
  focus: string;
  timeSlot: string;
  remainingSessions: number;
  status: "scheduled" | "in_progress" | "completed";
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "info" | "success" | "warning";
  read: boolean;
}

