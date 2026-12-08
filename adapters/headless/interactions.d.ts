export interface TactilePressOptions {
  /** Pixels of pointer movement before cancelling press (scroll-intent guard). Default: 8 */
  cancelDistance?: number;
  /** CSS class applied while pressed. Default: 'is-pressed' */
  pressedClass?: string;
  /** Reactive callback invoked when press state changes */
  onPressChange?: (pressed: boolean) => void;
}

export interface TiltShimmerOptions {
  /** Maximum 3D rotation angle in degrees. Default: 9 */
  maxDeg?: number;
  /** Rest sheen opacity (0..1). Default: 0 */
  idleSheen?: number;
  /** Active sheen opacity (0..1). Default: 1 */
  activeSheen?: number;
  /** CSS class applied while actively tilting. Default: 'is-tilting' */
  tiltingClass?: string;
}

export interface HeadlessController {
  destroy(): void;
}

export interface TiltShimmerController extends HeadlessController {
  reset(): void;
}

export declare function supportsBackdropFilter(): boolean;
export declare function prefersReducedMotion(): boolean;
export declare function createTactilePress(
  el: HTMLElement | null | undefined,
  options?: TactilePressOptions
): HeadlessController;
export declare function createTiltShimmer(
  el: HTMLElement | null | undefined,
  options?: TiltShimmerOptions
): TiltShimmerController;
