/**
 * Mock fixtures used only while the FastAPI backend is unavailable.
 * Shapes match `lib/api/types.ts` exactly, so swapping to real responses needs no UI changes.
 */
import type {
  Citation,
  DashboardSummary,
  DocumentChecklist,
  DocumentExplanation,
  EligibilityProfile,
  Helpline,
  Scheme,
} from '@/lib/api/types'

type SchemeSeed = Omit<Scheme, 'match_score' | 'match_reasons'> & {
  rule: (p: EligibilityProfile) => string[] | null
}

const schemeSeeds: SchemeSeed[] = [
  {
    id: 'pmmvy',
    name: 'Pradhan Mantri Matru Vandana Yojana',
    ministry: 'Ministry of Women and Child Development',
    category: 'health',
    summary: 'Cash incentive for pregnant and lactating women to support nutrition and safe delivery.',
    benefits: ['₹5,000 for the first child in instalments', '₹6,000 for a second child if it is a girl'],
    documents_required: ['Aadhaar card', 'MCP card', 'Bank or post office account details'],
    official_url: 'https://pmmvy.wcd.gov.in/',
    rule: (p) =>
      p.gender === 'female' && p.is_pregnant_or_lactating && p.age >= 19
        ? ['You are pregnant or lactating', 'You are 19 years or older']
        : null,
  },
  {
    id: 'ssy',
    name: 'Sukanya Samriddhi Yojana',
    ministry: 'Ministry of Finance',
    category: 'financial',
    summary: 'High-interest small savings account for a girl child below 10 years, opened by a parent.',
    benefits: ['Government-backed interest rate', 'Tax benefits under Section 80C', 'Maturity after 21 years'],
    documents_required: ["Girl child's birth certificate", "Parent's ID and address proof"],
    official_url: 'https://www.nsiindia.gov.in/',
    rule: (p) =>
      p.marital_status !== 'single' && p.age >= 18 ? ['You can open an account for your daughter under 10'] : null,
  },
  {
    id: 'standup-india',
    name: 'Stand-Up India',
    ministry: 'Department of Financial Services',
    category: 'livelihood',
    summary: 'Bank loans between ₹10 lakh and ₹1 crore for women and SC/ST entrepreneurs starting a new enterprise.',
    benefits: ['Composite loan for a greenfield enterprise', 'Handholding support via Stand-Up Mitra portal'],
    documents_required: ['Identity and address proof', 'Business plan', 'Caste certificate (if SC/ST)'],
    official_url: 'https://www.standupmitra.in/',
    rule: (p) =>
      p.age >= 18 && (p.gender === 'female' || p.category === 'sc' || p.category === 'st')
        ? ['Women entrepreneurs are eligible', 'You are 18 or older']
        : null,
  },
  {
    id: 'pmuy',
    name: 'Pradhan Mantri Ujjwala Yojana',
    ministry: 'Ministry of Petroleum and Natural Gas',
    category: 'health',
    summary: 'Free LPG connection for adult women from poor households.',
    benefits: ['Deposit-free LPG connection', 'First refill and stove support'],
    documents_required: ['Aadhaar card', 'Ration card', 'Bank account details'],
    official_url: 'https://www.pmuy.gov.in/',
    rule: (p) =>
      p.gender === 'female' && p.age >= 18 && p.annual_income <= 200000
        ? ['Adult woman applicant', 'Household income is in the eligible range']
        : null,
  },
  {
    id: 'mudra',
    name: 'Pradhan Mantri Mudra Yojana',
    ministry: 'Department of Financial Services',
    category: 'livelihood',
    summary: 'Collateral-free loans for small businesses under Shishu, Kishore, Tarun and Tarun Plus categories.',
    benefits: ['Loans up to ₹20 lakh', 'No collateral required'],
    documents_required: ['Identity and address proof', 'Business proof', 'Bank statements'],
    official_url: 'https://www.mudra.org.in/',
    rule: (p) =>
      p.age >= 18 && ['self-employed', 'business', 'artisan', 'farmer'].includes(p.occupation)
        ? ['You run or plan to run a small business']
        : null,
  },
  {
    id: 'nsp',
    name: 'National Scholarship Portal',
    ministry: 'Ministry of Electronics and IT',
    category: 'education',
    summary: 'Single window for central and state scholarships, including those reserved for girls.',
    benefits: ['Pre- and post-matric scholarships', 'Merit-cum-means scholarships'],
    documents_required: ['Previous mark sheet', 'Income certificate', 'Bank account in student name'],
    official_url: 'https://scholarships.gov.in/',
    rule: (p) => (p.is_student ? ['You are currently a student'] : null),
  },
  {
    id: 'pmay-g',
    name: 'Pradhan Mantri Awas Yojana – Gramin',
    ministry: 'Ministry of Rural Development',
    category: 'housing',
    summary: 'Financial assistance to build a pucca house for eligible rural households, with priority to women owners.',
    benefits: ['Up to ₹1.2 lakh in plains, ₹1.3 lakh in hilly areas', 'House registered in the woman’s name or jointly'],
    documents_required: ['Aadhaar card', 'Job card (MGNREGA)', 'Bank account details'],
    official_url: 'https://pmayg.nic.in/',
    rule: (p) => (p.is_rural && p.annual_income <= 300000 ? ['You live in a rural area', 'Income is within limit'] : null),
  },
  {
    id: 'one-stop-centre',
    name: 'One Stop Centre (Sakhi)',
    ministry: 'Ministry of Women and Child Development',
    category: 'safety',
    summary: 'Integrated support for women affected by violence: police help, medical aid, legal aid and shelter.',
    benefits: ['Temporary shelter up to 5 days', 'Free legal counselling', 'Medical and psychological support'],
    documents_required: ['No documents required to seek help'],
    official_url: 'https://wcd.gov.in/',
    rule: (p) => (p.gender === 'female' ? ['Available to all women facing violence'] : null),
  },
]

export function mockEligibleSchemes(profile: EligibilityProfile): Scheme[] {
  return schemeSeeds
    .map(({ rule, ...scheme }) => {
      const reasons = rule(profile)
      if (!reasons) return null
      const score = Math.min(98, 62 + reasons.length * 14 + (profile.annual_income < 150000 ? 6 : 0))
      return { ...scheme, match_score: score, match_reasons: reasons }
    })
    .filter((s): s is Scheme => s !== null)
    .sort((a, b) => b.match_score - a.match_score)
}

export const mockHelplines: Helpline[] = [
  { id: '112', name: 'National Emergency', number: '112', description: 'Police, fire and ambulance — single emergency number.', available: '24×7', kind: 'emergency' },
  { id: '181', name: 'Women Helpline', number: '181', description: 'Support for women facing violence, referrals to One Stop Centres.', available: '24×7', kind: 'women' },
  { id: '1091', name: 'Women in Distress (Police)', number: '1091', description: 'Police helpline for women’s safety.', available: '24×7', kind: 'women' },
  { id: '1098', name: 'Childline', number: '1098', description: 'Help for children in need of care and protection.', available: '24×7', kind: 'child' },
  { id: '15100', name: 'NALSA Legal Aid', number: '15100', description: 'Free legal services and advice from the National Legal Services Authority.', available: 'Working hours', kind: 'legal' },
  { id: '1930', name: 'Cyber Crime Helpline', number: '1930', description: 'Report online fraud, harassment and cyber crimes.', available: '24×7', kind: 'cyber' },
]

type LegalTopic = { keywords: string[]; answer: string; citations: Citation[] }

const legalTopics: LegalTopic[] = [
  {
    keywords: ['domestic', 'husband', 'beat', 'violence', 'in-laws', 'abuse', 'hit'],
    answer:
      'You are protected under the Protection of Women from Domestic Violence Act, 2005. "Domestic violence" includes physical, emotional, verbal, sexual and economic abuse.\n\nWhat you can do:\n• Contact a Protection Officer or the Women Helpline (181).\n• Ask the Magistrate for a protection order, residence order (you cannot be thrown out of the shared household), monetary relief, and custody orders.\n• Cruelty by a husband or his relatives is also a criminal offence under Section 85 of the Bharatiya Nyaya Sanhita, 2023.\n\nIf you are in immediate danger, call 112.',
    citations: [
      { title: 'Protection of Women from Domestic Violence Act, 2005', provision: 'Sections 3, 12, 17–22', source_url: 'https://www.indiacode.nic.in/' },
      { title: 'Bharatiya Nyaya Sanhita, 2023', provision: 'Section 85 (cruelty by husband or relatives)' },
    ],
  },
  {
    keywords: ['dowry'],
    answer:
      'Giving, taking or demanding dowry is illegal under the Dowry Prohibition Act, 1961. Demanding dowry is punishable with imprisonment of 6 months to 2 years and a fine.\n\nYou can file a complaint with the police or the Dowry Prohibition Officer. Gifts given voluntarily without demand should be listed in writing at the time of marriage.',
    citations: [
      { title: 'Dowry Prohibition Act, 1961', provision: 'Sections 3 and 4', source_url: 'https://www.indiacode.nic.in/' },
      { title: 'Bharatiya Nyaya Sanhita, 2023', provision: 'Section 80 (dowry death)' },
    ],
  },
  {
    keywords: ['workplace', 'office', 'boss', 'colleague', 'harass', 'posh'],
    answer:
      'The Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013 — known as the POSH Act — requires every employer with 10 or more employees to set up an Internal Committee.\n\nYou can file a written complaint within 3 months of the incident (extendable by another 3 months). If your workplace has fewer than 10 employees, complain to the Local Committee set up by the District Officer.',
    citations: [{ title: 'POSH Act, 2013', provision: 'Sections 4, 6 and 9', source_url: 'https://www.indiacode.nic.in/' }],
  },
  {
    keywords: ['maintenance', 'alimony', 'money', 'support', 'divorce'],
    answer:
      'A wife who cannot maintain herself can claim monthly maintenance from her husband under Section 144 of the Bharatiya Nagarik Suraksha Sanhita, 2023 (earlier Section 125 CrPC). This applies regardless of religion. Children and parents can also claim maintenance.\n\nYou can also seek monetary relief under the Domestic Violence Act and maintenance under your personal law during divorce proceedings.',
    citations: [
      { title: 'Bharatiya Nagarik Suraksha Sanhita, 2023', provision: 'Section 144' },
      { title: 'Protection of Women from Domestic Violence Act, 2005', provision: 'Section 20' },
    ],
  },
  {
    keywords: ['fir', 'police', 'complaint', 'refuse'],
    answer:
      'Police must register an FIR for a cognizable offence. You can file a "Zero FIR" at any police station regardless of where the incident happened — it will be transferred to the right station.\n\nIf the police refuse, you can send your complaint in writing to the Superintendent of Police, or approach the Magistrate. Information about certain offences against women must be recorded by a woman officer.',
    citations: [{ title: 'Bharatiya Nagarik Suraksha Sanhita, 2023', provision: 'Section 173 (information in cognizable cases)' }],
  },
]

export function mockLegalAnswer(question: string): { content: string; citations: Citation[] } {
  const q = question.toLowerCase()
  const score = (t: LegalTopic) => t.keywords.filter((k) => q.includes(k)).length * 10 - t.keywords.length
  const topic = legalTopics
    .filter((t) => t.keywords.some((k) => q.includes(k)))
    .sort((a, b) => score(b) - score(a))[0]
  if (topic) return { content: topic.answer, citations: topic.citations }
  return {
    content:
      'Thank you for your question. I can explain laws on domestic violence, dowry, workplace harassment, maintenance, filing an FIR and more. Could you share a little more about your situation — what happened, and what outcome you are hoping for?\n\nFor free legal advice, you can also call NALSA at 15100.',
    citations: [],
  }
}

export const mockDashboard: DashboardSummary = {
  saved_schemes: 3,
  conversations: 5,
  documents: 2,
  trusted_contacts: 2,
  recent_activity: [
    { id: 'a1', type: 'assistant', title: 'Asked about maintenance after separation', created_at: new Date(Date.now() - 3600e3).toISOString() },
    { id: 'a2', type: 'scheme', title: 'Saved Stand-Up India', created_at: new Date(Date.now() - 86400e3).toISOString() },
    { id: 'a3', type: 'document', title: 'Uploaded rental agreement', created_at: new Date(Date.now() - 3 * 86400e3).toISOString() },
  ],
}

export const mockChecklists: DocumentChecklist[] = [
  {
    id: 'fir',
    title: 'Filing a police complaint (FIR)',
    description: 'Carry these when you visit the police station. You can file an FIR even without documents.',
    items: [
      { id: 'fir-1', label: 'Written account of the incident', note: 'Date, time, place and what happened' },
      { id: 'fir-2', label: 'Any photo or government ID' },
      { id: 'fir-3', label: 'Evidence — photos, messages, medical reports', note: 'Keep copies; give the police copies only' },
      { id: 'fir-4', label: 'Names and contacts of witnesses' },
    ],
  },
  {
    id: 'dv',
    title: 'Domestic violence application',
    description: 'For an application to the Magistrate under the PWDV Act, 2005.',
    items: [
      { id: 'dv-1', label: 'Domestic Incident Report (DIR)', note: 'Prepared by the Protection Officer' },
      { id: 'dv-2', label: 'Marriage certificate or proof of relationship' },
      { id: 'dv-3', label: 'Proof of shared household', note: 'Rent agreement, utility bill, ration card' },
      { id: 'dv-4', label: 'Medical records of injuries, if any' },
      { id: 'dv-5', label: 'Details of income and expenses', note: 'For monetary relief' },
    ],
  },
  {
    id: 'scheme',
    title: 'Applying for a government scheme',
    description: 'Most central schemes ask for these common documents.',
    items: [
      { id: 'sc-1', label: 'Aadhaar card' },
      { id: 'sc-2', label: 'Bank account passbook (linked to Aadhaar)' },
      { id: 'sc-3', label: 'Income certificate' },
      { id: 'sc-4', label: 'Caste certificate', note: 'If applying under SC/ST/OBC' },
      { id: 'sc-5', label: 'Passport-size photographs' },
    ],
  },
]

export function mockExplanation(documentId: string, filename: string): DocumentExplanation {
  return {
    document_id: documentId,
    document_type: 'Rental agreement',
    summary: `"${filename}" appears to be an 11-month residential rental agreement. It sets the monthly rent, a security deposit, and the conditions under which either side can end the agreement.`,
    key_points: [
      'Monthly rent is due by the 5th of each month.',
      'Security deposit is refundable after deducting unpaid dues and damage.',
      'Either party may end the agreement with one month’s written notice.',
    ],
    important_dates: [
      { label: 'Agreement start', date: '2026-04-01' },
      { label: 'Agreement end', date: '2027-02-28' },
    ],
    cautions: [
      'Clause 9 lets the owner enter the house "at any time" — you can ask to change this to reasonable notice.',
      'There is no mention of when the deposit will be returned. Ask for a fixed timeline in writing.',
    ],
  }
}
