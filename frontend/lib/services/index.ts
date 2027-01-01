/**
 * Feature-module services. Each function calls the FastAPI backend, or returns mock data
 * when `config.useMockApi` is true. To go live, set NEXT_PUBLIC_API_BASE_URL — no UI changes needed.
 */
import { api, mockDelay } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'
import type {
  ChatRequest,
  ChatResponse,
  CreateTrustedContactRequest,
  DashboardSummary,
  DocumentChecklist,
  DocumentExplanation,
  EligibilityProfile,
  EligibilityResponse,
  Helpline,
  SosRequest,
  SosResponse,
  TrustedContact,
  UserDocument,
} from '@/lib/api/types'
import { config } from '@/lib/config'
import {
  mockChecklists,
  mockDashboard,
  mockEligibleSchemes,
  mockExplanation,
  mockHelplines,
  mockLegalAnswer,
} from '@/lib/mocks/data'

const useMock = () => config.useMockApi

export const dashboardService = {
  getSummary: (): Promise<DashboardSummary> =>
    useMock() ? mockDelay(mockDashboard) : api.get(endpoints.dashboard.summary),
}

export const schemeService = {
  checkEligibility: async (profile: EligibilityProfile): Promise<EligibilityResponse> => {
    if (useMock()) {
      const schemes = mockEligibleSchemes(profile)
      return mockDelay({ schemes, total: schemes.length }, 1100)
    }
    return api.post(endpoints.schemes.eligibility, profile)
  },
}

export const legalAssistantService = {
  /**
   * Sends one user turn. The backend runs RAG + LLM and returns the assistant message with citations.
   * For streaming later, swap this for a fetch reading `response.body` as a stream.
   */
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    if (useMock()) {
      const answer = mockLegalAnswer(request.message)
      return mockDelay(
        {
          conversation_id: request.conversation_id ?? `mock-${Date.now()}`,
          message: {
            id: `m-${Date.now()}`,
            role: 'assistant',
            content: answer.content,
            citations: answer.citations,
            created_at: new Date().toISOString(),
          },
        },
        1400,
      )
    }
    return api.post(endpoints.legalAssistant.chat, request, { language: request.language })
  },
}

/**
 * In-memory stores used only in mock mode. These UIs are behind sign-in, so they are reached only
 * when a real backend handles auth but the feature routes are not built yet.
 */
let mockContacts: TrustedContact[] = []
let mockDocuments: UserDocument[] = []

export const emergencyService = {
  getHelplines: (): Promise<Helpline[]> =>
    useMock() ? mockDelay(mockHelplines, 300) : api.get(endpoints.emergency.helplines),
  /** The backend records the alert and notifies the signed-in user's trusted contacts. */
  sendSos: (body: SosRequest): Promise<SosResponse> =>
    useMock()
      ? mockDelay({ alert_id: `sos-${Date.now()}`, notified_contacts: mockContacts.length }, 900)
      : api.post(endpoints.emergency.sos, body),
  listContacts: (): Promise<TrustedContact[]> =>
    useMock() ? mockDelay([...mockContacts], 300) : api.get(endpoints.emergency.contacts),
  addContact: async (body: CreateTrustedContactRequest): Promise<TrustedContact> => {
    if (!useMock()) return api.post(endpoints.emergency.contacts, body)
    const contact = { id: `c-${Date.now()}`, ...body }
    mockContacts = [...mockContacts, contact]
    return mockDelay(contact, 400)
  },
  removeContact: async (id: string): Promise<void> => {
    if (!useMock()) return api.delete(endpoints.emergency.contact(id))
    mockContacts = mockContacts.filter((c) => c.id !== id)
    return mockDelay(undefined, 300)
  },
}

export const documentService = {
  getChecklists: (): Promise<DocumentChecklist[]> =>
    useMock() ? mockDelay(mockChecklists, 300) : api.get(endpoints.documents.checklists),
  list: (): Promise<UserDocument[]> => (useMock() ? mockDelay([...mockDocuments], 300) : api.get(endpoints.documents.list)),
  upload: async (file: File): Promise<UserDocument> => {
    if (!useMock()) {
      const form = new FormData()
      form.append('file', file)
      return api.post(endpoints.documents.upload, form)
    }
    const doc: UserDocument = {
      id: `d-${Date.now()}`,
      filename: file.name,
      content_type: file.type,
      size_bytes: file.size,
      status: 'ready',
      uploaded_at: new Date().toISOString(),
    }
    mockDocuments = [doc, ...mockDocuments]
    return mockDelay(doc, 1200)
  },
  getExplanation: (id: string): Promise<DocumentExplanation> => {
    if (!useMock()) return api.get(endpoints.documents.explanation(id))
    const doc = mockDocuments.find((d) => d.id === id)
    return mockDelay(mockExplanation(id, doc?.filename ?? 'Document'), 1300)
  },
  remove: async (id: string): Promise<void> => {
    if (!useMock()) return api.delete(endpoints.documents.remove(id))
    mockDocuments = mockDocuments.filter((d) => d.id !== id)
    return mockDelay(undefined, 300)
  },
}
