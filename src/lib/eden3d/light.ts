import { normalize, type Vec3 } from "./mesh";

/** The one moment the scene shows: a winter sunset, with the sun in the gap left of Mansfield. */

/** Where the sun is drawn. */
export const DISC = normalize([-0.47, 0.092, -0.9]);
/** Where its light comes from: a little further round, so it rakes across the roofs and the snow. */
export const SUN = normalize([-0.93, 0.2, -0.3]);
/** Colours are linear light. */
export const SUN_COLOR: Vec3 = [4.5, 2.55, 1.30];
export const EXPOSURE = 0.60;
