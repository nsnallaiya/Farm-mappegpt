import type { SurveyPoint } from '../../types';

export interface SurveyFilterOptions {
  maxAccuracyM: number;
  minDistanceM: number;
  minIntervalMs: number;
}
export const DEFAULT_SURVEY_FILTER: SurveyFilterOptions = {
  maxAccuracyM: 15,
  minDistanceM: 2,
  minIntervalMs: 1500,
};

export function toSurveyPoint(position: GeolocationPosition): SurveyPoint {
  const { latitude, longitude, accuracy } = position.coords;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('GPS returned invalid coordinates.');
  }
  return { lat: latitude, lng: longitude, accuracy, timestamp: new Date(position.timestamp).toISOString() };
}

export function distanceBetweenM(a: Pick<SurveyPoint, 'lat' | 'lng'>, b: Pick<SurveyPoint, 'lat' | 'lng'>): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6378137 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function shouldAcceptSurveyPoint(
  point: SurveyPoint,
  previous: SurveyPoint | undefined,
  options: SurveyFilterOptions = DEFAULT_SURVEY_FILTER,
): boolean {
  if (!Number.isFinite(point.accuracy) || point.accuracy <= 0 || point.accuracy > options.maxAccuracyM) return false;
  if (!previous) return true;
  const elapsed = Date.parse(point.timestamp) - Date.parse(previous.timestamp);
  if (!Number.isFinite(elapsed) || elapsed < options.minIntervalMs) return false;
  return distanceBetweenM(previous, point) >= options.minDistanceM;
}

export function currentPosition(): Promise<SurveyPoint> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('GPS is not available in this browser.'));
    navigator.geolocation.getCurrentPosition(
      position => { try { resolve(toSurveyPoint(position)); } catch (error) { reject(error); } },
      error => reject(new Error(error.message)),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  });
}

export function watchPosition(onPoint: (point: SurveyPoint) => void, onError: (error: GeolocationPositionError) => void): number {
  if (!navigator.geolocation) throw new Error('GPS is not available.');
  return navigator.geolocation.watchPosition(
    position => { try { onPoint(toSurveyPoint(position)); } catch { /* Ignore malformed device fixes. */ } },
    onError,
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 },
  );
}

export async function requestScreenWakeLock(): Promise<(() => void) | null> {
  const wakeLockNavigator = navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> } };
  if (!wakeLockNavigator.wakeLock) return null;
  try {
    const lock = await wakeLockNavigator.wakeLock.request('screen');
    return () => { void lock.release(); };
  } catch { return null; }
}
