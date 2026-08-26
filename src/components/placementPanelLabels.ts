import {
  PROVISIONAL_PANEL_IDS,
  type ProvisionalPanelId,
} from '../domain/placement'

/**
 * The Studio exposes the complete conceptual panel catalog. Rendering support
 * is resolved separately so the selector, estimate, and campaign handoff all
 * share one canonical panel list.
 */
export const PLACEMENT_STUDIO_PANEL_IDS = PROVISIONAL_PANEL_IDS

export const PLACEMENT_PANEL_LABELS: Record<ProvisionalPanelId, string> = {
  hood: 'Hood',
  liftgate: 'Liftgate',
  'driver-front-fender': 'Driver front fender',
  'driver-front-door': 'Driver front door',
  'driver-rear-door': 'Driver rear door',
  'driver-rear-quarter': 'Driver rear quarter',
  'passenger-front-fender': 'Passenger front fender',
  'passenger-front-door': 'Passenger front door',
  'passenger-rear-door': 'Passenger rear door',
  'passenger-rear-quarter': 'Passenger rear quarter',
}
