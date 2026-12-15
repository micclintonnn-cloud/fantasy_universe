/**
 * Privacy-First Measurement & Event Tracking for Lorvia
 *
 * Aligned with Cookie & Analytics Notice (Data 2.txt):
 * - Essential storage only by default.
 * - Optional analytics events only fire when the visitor has opted in.
 * - Zero personal data (emails, names, phone) in telemetry payloads.
 */

export type AnalyticsEventType =
  | 'page_view'
  | 'visa_applied'
  | 'visa_exported'
  | 'sample_read_opened'
  | 'sample_scroll_depth'
  | 'purchase_link_clicked'
  | 'atlas_marker_inspected'
  | 'atlas_waypoint_scrubbed'
  | 'lore_entry_viewed'
  | 'newsletter_subscribed';

export interface AnalyticsEvent {
  event: AnalyticsEventType;
  properties?: Record<string, string | number | boolean>;
  timestamp: number;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'lorvia_cookie_preferences_v1';

export interface CookiePreferences {
  essential: true;
  optionalAnalytics: boolean;
  updatedAt: string;
}

class LorviaAnalyticsTracker {
  private eventsLog: AnalyticsEvent[] = [];

  public isOptionalAnalyticsEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
      return parsed.optionalAnalytics === true;
    } catch {
      return false;
    }
  }

  public track(
    event: AnalyticsEventType,
    properties: Record<string, string | number | boolean> = {}
  ): void {
    if (!this.isOptionalAnalyticsEnabled()) {
      return;
    }

    const sanitizedProps = { ...properties };
    delete sanitizedProps['email'];
    delete sanitizedProps['name'];
    delete sanitizedProps['phone'];

    const payload: AnalyticsEvent = {
      event,
      properties: sanitizedProps,
      timestamp: Date.now(),
    };

    this.eventsLog.push(payload);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('lorvia:telemetry', { detail: payload })
      );
    }
  }

  public trackPurchaseClick(platform: string, itemSku: string): void {
    this.track('purchase_link_clicked', {
      platform,
      itemSku,
      type: 'intent_click',
      verified_sale: false,
    });
  }

  public trackSampleEngagement(percent: number, readingTimeSeconds: number): void {
    this.track('sample_scroll_depth', {
      depth_percent: percent,
      duration_seconds: readingTimeSeconds,
    });
  }

  public trackVisaApplication(mode: 'preview' | 'live'): void {
    this.track('visa_applied', {
      mode,
      status: mode === 'preview' ? 'v105_preview_only' : 'recorded',
    });
  }

  public getLoggedEvents(): AnalyticsEvent[] {
    return [...this.eventsLog];
  }
}

export const analytics = new LorviaAnalyticsTracker();
