export type Role = "student" | "company";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
}

export interface RegisterInput {
  email: string;
  password: string;
  full_name: string;
  role: Role;
}

export interface AuthSession {
  access_token: string;
  token_type: string;
  user: User;
}

export interface School {
  id: number;
  name: string;
  city: string;
}

export interface Specialty {
  id: number;
  name: string;
  school_id: number | null;
}

export interface Education {
  id?: number;
  school: string;
  degree: string;
  start_year: number | null;
  end_year: number | null;
}

export interface Experience {
  id?: number;
  title: string;
  company: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface StudentProfile {
  full_name: string;
  email: string;
  headline: string;
  summary: string;
  school_id: number | null;
  school_name: string;
  specialty_id: number | null;
  specialty_name: string;
  level: string;
  city: string;
  github_username: string;
  skills: string[];
  educations: Education[];
  experiences: Experience[];
  avatar_path?: string | null;
  avatar_url?: string | null;
}

export interface StudentProfileInput {
  full_name: string;
  headline: string;
  summary: string;
  school_id: number | null;
  specialty_id: number | null;
  level: string;
  city: string;
  github_username: string;
  skills: string[];
  educations: Education[];
  experiences: Experience[];
}

export interface MediaUploadResponse {
  avatar_path?: string | null;
  avatar_url?: string | null;
  logo_path?: string | null;
  logo_url?: string | null;
}

export interface Company {
  user_id?: number;
  id?: number;
  name: string;
  sector: string;
  description: string;
  city: string;
  website: string;
  logo_path?: string | null;
  logo_url?: string | null;
}

export interface CompanyInput {
  name: string;
  sector: string;
  city: string;
  website: string;
  description?: string;
}

export interface CompanyCard {
  name: string;
  sector: string;
  city: string;
  website: string;
  logo_path?: string | null;
  logo_url?: string | null;
}

export type OfferStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "EXPIRED";

export interface OfferListItem {
  id: number;
  title: string;
  description?: string;
  city: string;
  duration_months: number;
  required_skills: string[];
  is_active?: boolean;
  status?: OfferStatus;
  is_expired?: boolean;
  closes_at?: string | null;
  closed_at?: string | null;
  updated_at?: string | null;
  created_at: string;
  company: CompanyCard;
  match_score?: number | null;
  school_eligible?: boolean;
  already_applied?: boolean;
  applications_count?: number | null;
  schools?: School[];
  school_ids?: number[];
}

export interface Offer extends OfferListItem {
  description: string;
  schools: School[];
}

export interface OfferInput {
  title: string;
  description: string;
  city: string;
  duration_months: number;
  required_skills: string[];
  school_ids: number[];
}

export interface ApplicationInput {
  cover_message: string;
}

export interface Application {
  id: number;
  status: string;
  offer_id: number;
  offer_title?: string;
}
