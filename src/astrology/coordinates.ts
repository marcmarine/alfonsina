/** Geographic coordinates of a place, in degrees. */
export interface Coordinates {
  /** Geographic latitude, north positive, [−90, 90]. */
  latitude: number
  /** Geographic longitude, east positive, [−180, 180]. */
  longitude: number
}

/**
 * Checks that the coordinates are numbers of degrees within range.
 *
 * @throws {RangeError} If the latitude is outside [−90, 90] or the longitude outside
 *   [−180, 180], or either is not a finite number.
 */
export function checkCoordinates({ latitude, longitude }: Coordinates): void {
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90) {
    throw new RangeError(`Latitude must be a number of degrees in [−90, 90]: ${latitude}`)
  }
  if (!Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError(`Longitude must be a number of degrees in [−180, 180]: ${longitude}`)
  }
}
