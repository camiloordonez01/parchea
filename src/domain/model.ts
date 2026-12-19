/** Unknown catalog facts are null; zero and false remain known facts. */
export type Company = 'solo' | 'pareja' | 'amigos' | 'familia';
export type Intent = 'desconectarme' | 'comer' | 'divertirme' | 'descubrir' | 'aprender' | 'compartir' | 'romantico' | 'intimidad' | 'conocer_personas';
export type Energy = 'low' | 'medium' | 'high';
export type Interaction = 'independent' | 'group' | 'activity';
export type DiscoveryScope = 'general' | 'intimidad' | 'coqueteo';
export type AgeBand = '18_24' | '25_34' | '35_49' | '50_64' | '65_plus';
export type SoloAge = AgeBand | 'no-indicado';
export interface CollectiveAge { menor: number; mayor: number }
export type AdultChoice = { branch: 'intimidad' | 'coqueteo'; everyoneAdultConfirmed: boolean } | null;
export type Condition = 'noAlcohol' | 'stepFree' | 'indoors';
export type Slot = 'morning' | 'afternoon' | 'night';
export type Budget = 'free' | { cap: 20000 | 40000 | 70000 } | 'unlimited';
export interface RecurrentSchedule {
  kind: 'recurring'; weekdays: number[] | null; opensMinute: number | null; closesMinute: number | null;
}
export interface EventSchedule { kind: 'event'; startsAt: string | null; endsAt: string | null }
export interface Experience {
  id: string; title: string; description: string; category: string;
  city: string; locationLabel: string; dataMode: 'illustrative'; companies: Company[] | null;
  groupMin: number | null; groupMax: number | null; minAge: number | null;
  primaryIntent: Intent | null; secondaryIntents: Intent[] | null;
  energy: Energy | null; interaction: Interaction | null; durationMinutes: number | null;
  priceMin: number | null; priceMax: number | null; currency: 'COP' | null; priceBasis: 'person' | 'group' | null;
  noAlcohol: boolean | null; stepFree: boolean | null; indoors: boolean | null;
  kind: 'recurring' | 'event'; schedule: RecurrentSchedule | EventSchedule;
  audienceAgeBands: AgeBand[] | null; discoveryScope: DiscoveryScope; status: 'active' | 'cancelled' | null;
}
export interface Diagnostic { row: number; id: string | null; field: string; code: string }
export interface CatalogMetadata { version: string; city: 'Cartago'; dataMode: 'illustrative'; source: string }
export interface CatalogSnapshot extends CatalogMetadata { experiences: Experience[]; diagnostics: Diagnostic[] }
export interface SearchPreferences {
  organizerAdultConfirmed: boolean; company: Company; groupSize: number; age: number | SoloAge | CollectiveAge | null;
  intent: Intent | 'variety'; adultChoice: AdultChoice;
  dateMode: 'any' | 'today' | 'tomorrow' | 'pick' | 'now'; selectedDate: string | null; slot: Slot | null;
  exactStartMinute: number | null; maxDurationMinutes: 60 | 120 | 180 | null;
  budget: Budget; requiredConditions: Condition[]; experienceKind: 'all' | 'recurring' | 'event';
  preferredEnergy: Energy | null; preferredInteraction: 'independent' | 'activity' | null;
}
export interface TemporalContext {
  referenceInstant: string; timeZone: 'America/Bogota'; offsetMinutes: -300; mode: 'demo';
}
export type Rescue = 'rest' | 'activate' | 'new' | 'variety';
export type PreferenceDraft = Omit<{ [K in keyof SearchPreferences]?: SearchPreferences[K] | undefined }, 'intent' | 'age'> & {
  intent?: SearchPreferences['intent'] | 'unsure' | 'adult' | undefined; rescue?: Rescue | undefined;
  age?: number | SoloAge | Partial<CollectiveAge> | null | undefined;
};
export interface ProposedInterval { proposedStart: string; proposedEnd: string }
export interface FieldReason { code: string; fields: string[] }
export type Availability = ({ available: true } & ProposedInterval) | { available: false; reasons: FieldReason[] };
export interface Cost { pricePerPerson: number | null; groupTotal: number | null }
export type Eligibility = ({ eligible: true; unknownFields: string[] } & ProposedInterval & Cost)
  | { eligible: false; reasons: FieldReason[] };
export interface Reason { code: string; facts: Record<string, string | number | boolean | null> }
export interface Recommendation extends ProposedInterval, Cost {
  experienceId: string; reasons: Reason[]; unknownFields: string[]; illustrative: true;
  pricePerPersonMin: number | null; groupTotalMin: number | null;
}
export interface Feedback { reason: 'price' | 'ambience' | 'category' | 'schedule'; category?: string; criteriaKey: string }
export interface FieldError { field: string; code: string }
export interface EditProposal { fields: string[]; code: string }
export type PreferenceValidation = { valid: true; preferences: SearchPreferences } | { valid: false; errors: FieldError[] };
export type SearchOutcome =
  | { status: 'invalid-input'; errors: FieldError[] }
  | { status: 'results'; recommendations: Recommendation[]; hasMore: boolean }
  | { status: 'no-matches'; reasons: FieldReason[]; proposals: EditProposal[] }
  | { status: 'empty-catalog'; diagnostics: Diagnostic[] }
  | { status: 'exhausted'; proposals: EditProposal[] }
  | { status: 'unchanged' };
export interface ExplorationSession {
  phase: 'entry' | 'preferences' | 'summary' | 'results' | 'detail' | 'chosen';
  draft: PreferenceDraft; preferences: SearchPreferences | null; feedback: Feedback[];
  rejectedCategories: string[]; criteriaKey: string | null; seenIds: string[]; currentResults: Recommendation[];
  activeExperienceId: string | null; selectedExperienceId: string | null;
}
/** Module contracts for subsequent phases; no UI or IO dependencies. */
export type NormalizeCatalog = (rows: readonly unknown[], metadata: CatalogMetadata) => CatalogSnapshot;
export type ValidatePreferences = (draft: PreferenceDraft, context: TemporalContext) => PreferenceValidation;
export type EvaluateEligibility = (experience: Experience, preferences: SearchPreferences, context: TemporalContext, rejectedCategories?: readonly string[]) => Eligibility;
export type Recommend = (snapshot: CatalogSnapshot, preferences: PreferenceDraft, context: TemporalContext, rejectedCategories?: readonly string[], seenIds?: readonly string[]) => SearchOutcome;
