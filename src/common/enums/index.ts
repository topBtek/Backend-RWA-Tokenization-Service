export enum UserRole {
  ADMIN = 'admin',
  ISSUER = 'issuer',
  COMPLIANCE_OFFICER = 'compliance_officer',
  INVESTOR = 'investor',
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  INVITED = 'invited',
}

export enum InvestorType {
  INDIVIDUAL = 'individual',
  INSTITUTION = 'institution',
}

export enum KycStatus {
  NOT_STARTED = 'not_started',
  PENDING = 'pending',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum AccreditationStatus {
  UNKNOWN = 'unknown',
  PENDING = 'pending',
  ACCREDITED = 'accredited',
  NOT_ACCREDITED = 'not_accredited',
}

export enum AssetType {
  REAL_ESTATE = 'real_estate',
  PRIVATE_EQUITY = 'private_equity',
  FUND = 'fund',
  DEBT = 'debt',
  COMMODITY = 'commodity',
  ART = 'art',
  INFRASTRUCTURE = 'infrastructure',
  OTHER = 'other',
}

export enum AssetStatus {
  DRAFT = 'draft',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  TOKENIZED = 'tokenized',
  ARCHIVED = 'archived',
}

export enum OfferingStatus {
  DRAFT = 'draft',
  PENDING_COMPLIANCE = 'pending_compliance',
  OPEN = 'open',
  PAUSED = 'paused',
  CLOSED = 'closed',
  SETTLED = 'settled',
  CANCELLED = 'cancelled',
}

export enum OfferingType {
  REG_D_506B = 'reg_d_506b',
  REG_D_506C = 'reg_d_506c',
  REG_S = 'reg_s',
  REG_CF = 'reg_cf',
  REG_A_PLUS = 'reg_a_plus',
  PRIVATE = 'private',
}

export enum SubscriptionStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  COMPLIANCE_HOLD = 'compliance_hold',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  FUNDED = 'funded',
  ALLOCATED = 'allocated',
  SETTLED = 'settled',
  CANCELLED = 'cancelled',
}

export enum TokenStandard {
  ERC20 = 'ERC20',
  ERC3643 = 'ERC3643',
}

export enum TransferStatus {
  REQUESTED = 'requested',
  COMPLIANCE_REVIEW = 'compliance_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SETTLED = 'settled',
  FAILED = 'failed',
}

export enum ComplianceDecision {
  PASS = 'pass',
  FAIL = 'fail',
  MANUAL_REVIEW = 'manual_review',
}

export enum DocumentType {
  OFFERING_MEMORANDUM = 'offering_memorandum',
  SUBSCRIPTION_AGREEMENT = 'subscription_agreement',
  KYC_ID = 'kyc_id',
  KYC_PROOF_OF_ADDRESS = 'kyc_proof_of_address',
  ACCREDITATION_EVIDENCE = 'accreditation_evidence',
  VALUATION_REPORT = 'valuation_report',
  LEGAL_OPINION = 'legal_opinion',
  OTHER = 'other',
}

export enum WalletType {
  CUSTODIAL = 'custodial',
  NON_CUSTODIAL = 'non_custodial',
}

export enum RestrictionType {
  WHITELIST_ONLY = 'whitelist_only',
  LOCKUP = 'lockup',
  MAX_INVESTORS = 'max_investors',
  MIN_TICKET = 'min_ticket',
  MAX_TICKET = 'max_ticket',
  JURISDICTION_ALLOW = 'jurisdiction_allow',
  JURISDICTION_DENY = 'jurisdiction_deny',
  ACCREDITED_ONLY = 'accredited_only',
  VOLUME_LIMIT = 'volume_limit',
  SANCTIONS_SCREENING = 'sanctions_screening',
}

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  APPROVE = 'approve',
  REJECT = 'reject',
  LOGIN = 'login',
  TRANSFER = 'transfer',
  MINT = 'mint',
  BURN = 'burn',
}

export enum QueueName {
  KYC = 'kyc',
  COMPLIANCE = 'compliance',
  WEBHOOKS = 'webhooks',
  SETTLEMENT = 'settlement',
}
