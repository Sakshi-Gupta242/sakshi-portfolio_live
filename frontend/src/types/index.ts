export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ResumeRequestPayload {
  full_name: string;
  email: string;
  company: string;
  designation: string;
  purpose: string;
  message?: string;
  website?: string;
}

export interface ResumeRequestResponse {
  request_code: string;
  status: RequestStatus;
  message: string;
  created_at: string;
  access_token: string;
  access_path: string;
  expires_at: string;
  visitor_email_sent: boolean;
  visitor_email_status: string;
  owner_email_sent: boolean;
  owner_email_status: string;
}

export interface ResumeAccessDetails {
  authorized: boolean;
  request_code: string;
  visitor_name: string;
  company: string;
  expires_at: string;
  view_url: string;
  download_url: string;
  url_ttl_seconds: number;
  storage_backend: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
}

export interface AdminLoginResponse {
  access_token: string;
  token_type: string;
  expires_at: string;
  admin: AdminUser;
}

export interface AdminStats {
  total_requests: number;
  pending_requests: number;
  approved_requests: number;
  rejected_requests: number;
  active_links: number;
  revoked_links: number;
  expired_links: number;
  total_views: number;
  total_downloads: number;
  unread_contacts: number;
  total_contacts: number;
  storage_mode: string;
  resume_available: boolean;
  email_configured: boolean;
  sender_sandbox_mode: boolean;
  webhook_configured: boolean;
}

export interface ResumeAccessEventItem {
  id: string;
  event_type: 'VIEW' | 'DOWNLOAD' | string;
  ip_address: string | null;
  owner_notified: boolean;
  owner_email_status: string | null;
  created_at: string;
}

export interface AdminResumeRequestItem {
  id: string;
  request_code: string;
  full_name: string;
  email: string;
  company: string;
  designation: string;
  purpose: string;
  message: string | null;
  status: RequestStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  access_link_issued: boolean;
  access_link_status: 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'NOT_ISSUED';
  active_token_expires_at: string | null;
  access_count: number;
  view_count: number;
  download_count: number;
  last_accessed_at: string | null;
  visitor_email_sent: boolean;
  visitor_email_status: string | null;
  owner_email_sent: boolean;
  owner_email_status: string | null;
  webhook_delivery_status: string | null;
  events: ResumeAccessEventItem[];
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ContactResponse {
  id: string;
  message: string;
  created_at: string;
  owner_email_sent: boolean;
  owner_email_status: string;
  visitor_email_sent: boolean;
  visitor_email_status: string;
}

export interface AdminContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  owner_email_sent: boolean;
  owner_email_status: string | null;
  visitor_email_sent: boolean;
  visitor_email_status: string | null;
  created_at: string;
}

export type CertificationCategory =
  | 'AI & Data Science'
  | 'Cloud & Cybersecurity'
  | 'Professional Development';

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  category: CertificationCategory;
  domain: string;
  date: string;
  credentialType: string;
  selectionReason: string;
  filePath: string;
  fileType: 'pdf' | 'image';
  downloadFilename: string;
  featured: boolean;
  verificationUrl?: string;
}

export interface CertificateModalAsset {
  title: string;
  issuer: string;
  date?: string;
  subtitle?: string;
  filePath: string;
  fileType: 'pdf' | 'image';
  downloadFilename: string;
  verificationUrl?: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  technologies: string[];
  description: string;
  problemStatement: string;
  solution: string;
  architectureSummary: string;
  myContribution: string;
  challengesFaced: string;
  features: string[];
  highlights: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  visualType: 'aaharsetu' | 'jeevrakshak' | 'railway';
}
