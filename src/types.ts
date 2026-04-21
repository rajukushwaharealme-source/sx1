export type UserRole = "creator" | "developer" | "freelancer" | "brand" | "admin";

export interface UserProfile {
  uid: string;
  fullName: string;
  displayName?: string; // Aligning with common usage
  email: string;
  role: UserRole;
  onboarded: boolean;
  profilePhoto?: string;
  photoURL?: string; // Aligning with Firebase Auth
  bio?: string;
  category?: string;
  skills: string[];
  portfolioLinks?: string[];
  socialLinks?: {
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    github?: string;
    website?: string;
  };
  stats?: {
    followers?: string;
    completedProjects?: number;
    rating?: number;
    viewCount?: number;
    responseTime?: string;
    acceptanceRate?: number;
  };
  pricing?: {
    hourly?: number;
    project?: number;
    description?: string;
  };
  verified: boolean;
  isVerified?: boolean; // Legacy fix
  verificationStatus?: "not_requested" | "pending" | "approved" | "rejected";
  trustScore?: number;
  idVerified?: boolean;
  portfolioVerified?: boolean;
  suspiciousFlags?: string[];
  isPremium?: boolean;
  priorityScore?: number;
  isFeatured?: boolean;
  premiumExpiresAt?: string;
  visible: boolean;
  isVisible?: boolean; // Legacy fix
  banned?: boolean;
  isOnline?: boolean;
  lastActive?: string;
  profileCompletion?: number;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  type: "user_signup" | "deal_created" | "deal_closed" | "verification_granted" | "user_banned" | "broadcast_sent";
  message: string;
  userId?: string;
  adminId?: string;
  timestamp: string;
}

export interface TalentRecommendation {
  talentId: string;
  matchScore: number;
  reasons: string[];
  status: "suggested" | "approved" | "rejected" | "manual_override";
  timestamp: string;
}

export interface ProjectRequirement {
  id: string;
  clientId: string;
  title: string;
  description: string;
  type: "promotion" | "reel" | "app" | "website" | "design" | "editing" | "ugc" | "marketing" | "other";
  budgetRange: string;
  timeline: string;
  status: "new" | "under_review" | "awaiting_approval" | "matched" | "active" | "completed" | "cancelled";
  internalNotes?: string;
  recommendations?: TalentRecommendation[];
  createdAt: string;
}

export type DealStatus = 
  | "proposal_sent" 
  | "client_approved" 
  | "payment_pending" 
  | "payment_received" 
  | "work_started" 
  | "work_delivered" 
  | "completed" 
  | "cancelled";

export interface Deal {
  id: string;
  requirementId: string;
  clientId: string;
  talentId: string;
  title: string;
  totalValue: number;
  commissionPercentage: number; // e.g., 20 for 20%
  platformEarnings: number; // Calculated: totalValue * (commissionPercentage / 100)
  talentEarnings: number; // Calculated: totalValue - platformEarnings
  paymentStatus: "unpaid" | "partially_paid" | "fully_paid" | "escrowed";
  status: DealStatus;
  timeline: {
    stage: DealStatus;
    note: string;
    timestamp: string;
  }[];
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BroadcastMessage {
  id: string;
  title: string;
  content: string;
  targetRole: UserRole | "all";
  adminId: string;
  sentAt: string;
}

export interface SupportReport {
  id: string;
  reporterId: string;
  subjectId: string; // User or Project ID
  type: "spam" | "harassment" | "payment_issue" | "other";
  description: string;
  status: "open" | "investigating" | "resolved" | "dismissed";
  adminNotes?: string;
  createdAt: string;
}

export type MessageType = "text" | "offer" | "system" | "file";

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  text: string;
  type: MessageType;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  offer?: {
    budget: number;
    timeline: string;
    description: string;
    status: "pending" | "accepted" | "rejected";
  };
  readBy: string[];
  createdAt: string;
}

export interface ChatThread {
  id: string;
  dealId?: string;
  requirementId?: string;
  participants: string[];
  participantDetails?: {
    [uid: string]: {
      displayName: string;
      photoURL: string;
      role: UserRole;
      lastActive?: string;
      isOnline?: boolean;
    };
  };
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: string;
  };
  updatedAt: string;
  createdAt: string;
}

export type NotificationType = 
  | "new_request" 
  | "message" 
  | "approval" 
  | "project_update" 
  | "payment_update" 
  | "broadcast"
  | "proposal_received"
  | "proposal_accepted"
  | "proposal_approved"
  | "verification_update"
  | "hiring_inquiry_reply";

export type HiringInquiryStatus = 
  | "new" 
  | "under_review" 
  | "replied" 
  | "matched" 
  | "in_discussion" 
  | "active" 
  | "completed" 
  | "rejected";

export interface HiringInquiry {
  id: string;
  fullName: string;
  email: string;
  companyName?: string;
  talentType: "content_creator" | "developer" | "freelancer" | "designer" | "video_editor" | "marketer" | "other";
  serviceCategory: string;
  projectTitle: string;
  projectSummary: string;
  projectDescription: string;
  budget: {
    min: number;
    max: number;
    currency: "INR" | "USD";
    type: "fixed" | "range";
  };
  timeline: string;
  experienceLevel: "beginner" | "intermediate" | "expert" | "not_sure";
  contactMethod: "email" | "platform" | "whatsapp";
  additionalNotes?: string;
  attachments?: string[];
  status: HiringInquiryStatus;
  adminNotes?: string;
  replies?: {
    id: string;
    senderId: string;
    text: string;
    createdAt: any;
  }[];
  createdAt: any;
  updatedAt: any;
  clientId?: string; // Optional if submitted by guest or linked to account
}

export interface AppNotification {
  id: string;
  userId: string; // Recipient
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  createdAt: any; // Timestamp
}

export type ProposalStatus = "pending_admin" | "pending_client" | "accepted" | "rejected" | "withdrawn";

export type CreatorApplicationStatus = 
  | "pending" 
  | "under_review" 
  | "approved" 
  | "rejected" 
  | "contacted";

export interface CreatorApplication {
  id: string;
  fullName: string;
  brandName?: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  role: string; // What do you do?
  joinAs: string; // What do you want to join as?
  mainCategory: string;
  subCategory?: string;
  skills: string[];
  yearsOfExperience?: string;
  availability?: "full_time" | "part_time" | "freelance" | "weekends" | "on_demand";
  shortBio: string;
  whyJoin?: string;
  portfolioLink: string;
  additionalPortfolioLinks?: string[];
  primaryPlatform?: string;
  audienceSize?: string;
  niche?: string;
  websiteLink?: string;
  linkedinLink?: string;
  instagramLink?: string;
  youtubeLink?: string;
  githubLink?: string;
  otherLinks?: string[];
  adminMessage: string;
  status: CreatorApplicationStatus;
  adminNotes?: string;
  createdAt: any;
  updatedAt: any;
  userId?: string; // If registered while applying
}

export interface Proposal {
  id: string;
  requirementId: string;
  talentId: string;
  clientId: string;
  price: number;
  timeline: string;
  message: string;
  portfolioLinks: string[];
  deliverables?: string[];
  termsAgreed: boolean;
  status: ProposalStatus;
  adminFeedback?: string;
  createdAt: any;
  updatedAt: any;
  talent?: {
    displayName: string;
    photoURL?: string;
    role: string;
  };
  projectTitle?: string;
}
