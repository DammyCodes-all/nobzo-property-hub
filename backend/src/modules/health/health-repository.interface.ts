export const HEALTH_REPOSITORY = Symbol('HEALTH_REPOSITORY');

export interface HealthRepository {
  /** Returns true when a trivial database query succeeds. */
  ping(): Promise<boolean>;
}
