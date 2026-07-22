import type {
  HrScholarship,
  HrScholarshipApplicationDetail,
  HrScholarshipApplicationItem,
  HrScholarshipListParams,
  HrScholarshipListItem
} from '../model/types';

export interface RawMeta {
  total?: number;
  per_page?: number;
  current_page?: number;
  total_pages?: number;
}

interface RawScholarshipRequirementObj {
  id?: string;
  title?: string;
}

type RawScholarshipRequirement = string | RawScholarshipRequirementObj;

export interface RawScholarshipItem {
  id: string;
  title: string;
  company?: string;
  description?: string;
  image_url?: string;
  imageUrl?: string;
  amount?: number | string;
  amount_currency?: string;
  amountCurrency?: string;
  deadline: string;
  status: HrScholarship['status'];
  application_count?: number;
  applicationCount?: number;
  awarded_count?: number;
  awardedCount?: number;
  total_slots?: number;
  totalSlots?: number;
  min_g_p_a?: number;
  minGPA?: number;
  target_majors?: string[];
  targetMajors?: string[];
  requirements?: RawScholarshipRequirement[];
  benefits?: string[];
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface RawContractResponse<T> {
  code?: number;
  message?: string;
  data?: T;
  meta?: RawMeta;
}

export interface RawScholarshipStatsResponse {
  data?: {
    total_active?: number;
    total_applications?: number;
    total_awarded?: number;
    total_value?: number;
  };
}

export interface RawApplicationItem {
  id: string;
  scholarship_id?: string;
  scholarshipId?: string;
  student_id?: string;
  studentId?: string;
  student_full_name?: string | null;
  studentFullName?: string | null;
  student_email?: string | null;
  studentEmail?: string | null;
  student_avatar_url?: string | null;
  studentAvatarUrl?: string | null;
  status: string;
  submitted_at?: string;
  submittedAt?: string;
  created_at?: string;
  createdAt?: string;
  note?: string | null;
  feedback?: string | null;
  submitted_form_url?: string | null;
  submittedFormUrl?: string | null;
  awarded_amount?: number | string | null;
  awardedAmount?: number | string | null;
  decision_date?: string | null;
  decisionDate?: string | null;
  updated_at?: string;
  updatedAt?: string;
}

export const normalizeApplicationStatus = (status: string): HrScholarshipApplicationItem['status'] => {
  if (status === 'reviewing' || status === 'under_review') return 'under_review';
  if (status === 'approved') return 'approved';
  if (status === 'rejected') return 'rejected';
  return 'submitted';
};

export const mapSortField = (sort?: HrScholarshipListParams['sort']) => {
  if (!sort) return undefined;
  return sort;
};

const toRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const toStringValue = (value: unknown): string => (typeof value === 'string' ? value : '');

const toNumberValue = (value: unknown, fallback = 0): number => {
  const normalized = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(normalized) ? normalized : fallback;
};

const toNullableStringValue = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const toNullableNumberValue = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const normalized = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(normalized) ? normalized : null;
};

const normalizeStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      const record = toRecord(item);
      return toStringValue(record.title) || toStringValue(record.name) || toStringValue(record.value);
    })
    .filter(Boolean);
};

const normalizeStringListValue = (value: unknown): string[] => {
  if (Array.isArray(value)) return normalizeStringArray(value);
  if (typeof value !== 'string') return [];

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const extractFromArrayById = (value: unknown, id: string): Record<string, unknown> | null => {
  if (!Array.isArray(value)) return null;
  const records = value.map((item) => toRecord(item)).filter((item) => Object.keys(item).length > 0);
  if (records.length === 0) return null;
  const matched = records.find((item) => toStringValue(item.id) === id || toStringValue(item.scholarship_id) === id);
  return matched || records[0];
};

const findDeepValue = (input: unknown, keys: string[], maxDepth = 6): unknown => {
  if (!input || maxDepth < 0) return undefined;

  if (Array.isArray(input)) {
    for (const item of input) {
      const found = findDeepValue(item, keys, maxDepth - 1);
      if (found !== undefined) return found;
    }
    return undefined;
  }

  if (typeof input !== 'object') return undefined;

  const record = input as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }

  for (const value of Object.values(record)) {
    const found = findDeepValue(value, keys, maxDepth - 1);
    if (found !== undefined) return found;
  }

  return undefined;
};

export const extractScholarshipDetailItem = (response: unknown, id: string): Record<string, unknown> => {
  const root = toRecord(response);

  const directArray = extractFromArrayById(root.data, id);
  if (directArray) return directArray;

  const level1 = root.data ?? root.scholarship ?? root.item ?? response;

  const level1Array = extractFromArrayById(level1, id);
  if (level1Array) return level1Array;

  const level1Record = toRecord(level1);
  const level2 = level1Record.data ?? level1Record.scholarship ?? level1Record.item ?? level1;

  const level2Array = extractFromArrayById(level2, id);
  if (level2Array) return level2Array;

  const extracted = toRecord(level2);
  if (Object.keys(extracted).length > 0) return extracted;
  return root;
};

export const mapScholarshipListItem = (item: RawScholarshipItem): HrScholarshipListItem => ({
  id: item.id,
  title: item.title,
  company: item.company || '',
  description: item.description || '',
  amount: Number(item.amount || 0),
  deadline: item.deadline,
  status: item.status,
  applicationCount: item.application_count || item.applicationCount || 0,
  awardedCount: item.awarded_count || item.awardedCount || 0,
  totalSlots: item.total_slots || item.totalSlots || 1,
  minGPA: item.min_g_p_a || item.minGPA || 0,
  imageUrl: item.imageUrl || item.image_url,
  targetMajors: item.target_majors || item.targetMajors || [],
  requirements: Array.isArray(item.requirements)
    ? item.requirements.map((req) => (typeof req === 'string' ? req : req.title)).filter((v): v is string => Boolean(v))
    : [],
  benefits: item.benefits || [],
  createdAt: item.created_at || item.createdAt
});

export const mapScholarshipDetail = (itemLike: unknown): HrScholarship => {
  const item = toRecord(itemLike);
  const companyValue = findDeepValue(item, ['company']);
  const company = typeof companyValue === 'string' ? companyValue : toStringValue(toRecord(companyValue).name);
  const statusRaw = toStringValue(findDeepValue(item, ['status']));

  const idValue = findDeepValue(item, ['id', 'scholarship_id']);
  const titleValue = findDeepValue(item, ['title', 'name']);
  const descriptionValue = findDeepValue(item, ['description', 'content']);
  const amountValue = findDeepValue(item, ['amount', 'value', 'scholarship_amount']);
  const amountCurrencyValue = findDeepValue(item, ['amountCurrency', 'amount_currency', 'currency']);
  const deadlineValue = findDeepValue(item, ['deadline', 'end_date']);
  const applicationCountValue = findDeepValue(item, ['applicationCount', 'application_count', 'applications_count']);
  const awardedCountValue = findDeepValue(item, ['awardedCount', 'awarded_count', 'awards_count']);
  const totalSlotsValue = findDeepValue(item, ['totalSlots', 'total_slots', 'slots']);
  const minGpaValue = findDeepValue(item, ['minGPA', 'min_g_p_a', 'min_gpa']);
  const imageUrlValue = findDeepValue(item, ['imageUrl', 'image_url']);
  const targetMajorsValue = findDeepValue(item, ['targetMajors', 'target_majors', 'majors']);
  const targetUniversitiesValue = findDeepValue(item, ['targetUniversities', 'target_universities', 'universities']);
  const levelValue = findDeepValue(item, ['level', 'levels', 'educationLevel', 'education_level']);
  const requirementsValue = findDeepValue(item, ['requirements', 'criteria']);
  const benefitsValue = findDeepValue(item, ['benefits', 'perks']);
  const createdAtValue = findDeepValue(item, ['createdAt', 'created_at']);
  const updatedAtValue = findDeepValue(item, ['updatedAt', 'updated_at']);

  return {
    id: toStringValue(idValue),
    title: toStringValue(titleValue),
    company,
    description: toStringValue(descriptionValue),
    amount: toNumberValue(amountValue, 0),
    amountCurrency: toStringValue(amountCurrencyValue) || 'VND',
    deadline: toStringValue(deadlineValue),
    status: (statusRaw || 'draft') as HrScholarship['status'],
    applicationCount: toNumberValue(applicationCountValue, 0),
    awardedCount: toNumberValue(awardedCountValue, 0),
    totalSlots: toNumberValue(totalSlotsValue, 1),
    minGPA: toNumberValue(minGpaValue, 0),
    imageUrl: toStringValue(imageUrlValue) || undefined,
    targetMajors: normalizeStringListValue(targetMajorsValue),
    targetUniversities: normalizeStringListValue(targetUniversitiesValue),
    level: normalizeStringListValue(levelValue),
    requirements: normalizeStringArray(requirementsValue),
    benefits: normalizeStringArray(benefitsValue),
    createdAt: toStringValue(createdAtValue) || new Date().toISOString(),
    updatedAt: toStringValue(updatedAtValue) || toStringValue(createdAtValue) || new Date().toISOString()
  };
};

export const mapApplicationListItem = (item: RawApplicationItem): HrScholarshipApplicationItem => ({
  id: item.id,
  scholarshipId: item.scholarship_id || item.scholarshipId || '',
  studentId: item.student_id || item.studentId || '',
  studentFullName: toNullableStringValue(item.student_full_name || item.studentFullName),
  studentEmail: toNullableStringValue(item.student_email || item.studentEmail),
  studentAvatarUrl: toNullableStringValue(item.student_avatar_url || item.studentAvatarUrl),
  status: normalizeApplicationStatus(item.status),
  submittedAt: item.submitted_at || item.submittedAt || item.created_at || item.createdAt || ''
});

export const mapApplicationDetail = (item: RawApplicationItem): HrScholarshipApplicationDetail => ({
  ...mapApplicationListItem(item),
  note: toNullableStringValue(item.note),
  feedback: toNullableStringValue(item.feedback),
  submittedFormUrl: toNullableStringValue(item.submitted_form_url || item.submittedFormUrl),
  awardedAmount: toNullableNumberValue(item.awarded_amount || item.awardedAmount),
  decisionDate: toNullableStringValue(item.decision_date || item.decisionDate),
  updatedAt: item.updated_at || item.updatedAt || item.submitted_at || item.submittedAt || item.created_at || item.createdAt || ''
});
