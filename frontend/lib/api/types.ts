/**
 * Shared request/response contracts. Mirror these as Pydantic models in the FastAPI backend.
 */

export type LanguageCode = 'en' | 'hi' | 'kn' | 'te' | 'ta' | 'mr' | 'bn' | 'ml'

// ---------- Auth & users ----------
export interface User {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  state: string | null
  preferred_language: LanguageCode
  avatar_url: string | null
  auth_provider: 'password' | 'google' | 'phone'
  created_at: string
}

export interface LoginRequest {
  email: string
  password: string
}
export interface RegisterRequest {
  full_name: string
  email: string
  password: string
  preferred_language: LanguageCode
}
export interface OtpRequest {
  phone: string
}
export interface OtpRequestResponse {
  request_id: string
  expires_in_seconds: number
}
export interface OtpVerifyRequest {
  phone: string
  otp: string
  request_id: string
}
export interface AuthResponse {
  user: User
}
export interface ResetPasswordRequest {
  token: string
  new_password: string
}
export interface UpdateProfileRequest {
  full_name?: string
  phone?: string | null
  state?: string | null
  preferred_language?: LanguageCode
}
export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

// ---------- Dashboard ----------
export interface ActivityItem {
  id: string
  type: 'scheme' | 'assistant' | 'document' | 'emergency'
  title: string
  created_at: string
}
export interface DashboardSummary {
  saved_schemes: number
  conversations: number
  documents: number
  trusted_contacts: number
  recent_activity: ActivityItem[]
}

// ---------- Schemes ----------
export type Gender = 'female' | 'male' | 'other'
export type SocialCategory = 'general' | 'obc' | 'sc' | 'st' | 'ews'

export interface EligibilityProfile {
  age: number
  gender: Gender
  state: string
  annual_income: number
  category: SocialCategory
  occupation: string
  marital_status: 'single' | 'married' | 'widowed' | 'divorced' | 'separated'
  is_pregnant_or_lactating: boolean
  has_disability: boolean
  is_student: boolean
  is_rural: boolean
}

export interface Scheme {
  id: string
  name: string
  ministry: string
  category: 'financial' | 'education' | 'health' | 'housing' | 'livelihood' | 'safety'
  summary: string
  benefits: string[]
  documents_required: string[]
  official_url: string
  /** 0–100 eligibility score computed by the backend */
  match_score: number
  match_reasons: string[]
}

export interface EligibilityResponse {
  schemes: Scheme[]
  total: number
}

// ---------- Legal assistant ----------
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: Citation[]
  created_at: string
}
export interface Citation {
  title: string
  provision: string
  source_url?: string
}
export interface ChatRequest {
  conversation_id?: string
  message: string
  language: LanguageCode
}
export interface ChatResponse {
  conversation_id: string
  message: ChatMessage
}

// ---------- Emergency ----------
export interface Helpline {
  id: string
  name: string
  number: string
  description: string
  available: string
  kind: 'emergency' | 'women' | 'child' | 'legal' | 'cyber'
}
export interface TrustedContact {
  id: string
  name: string
  phone: string
  relationship: string
}
export interface CreateTrustedContactRequest {
  name: string
  phone: string
  relationship: string
}
export interface SosRequest {
  latitude: number | null
  longitude: number | null
  accuracy_m: number | null
  message?: string
}
export interface SosResponse {
  alert_id: string
  notified_contacts: number
}

// ---------- Documents ----------
export interface UserDocument {
  id: string
  filename: string
  content_type: string
  size_bytes: number
  status: 'processing' | 'ready' | 'failed'
  uploaded_at: string
}
export interface DocumentExplanation {
  document_id: string
  document_type: string
  summary: string
  key_points: string[]
  important_dates: { label: string; date: string }[]
  cautions: string[]
}
export interface ChecklistItem {
  id: string
  label: string
  note?: string
}
export interface DocumentChecklist {
  id: string
  title: string
  description: string
  items: ChecklistItem[]
}
