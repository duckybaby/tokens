// Ambient type declarations for apcach. The package ships no .d.ts.
// Signatures derived from node_modules/apcach/index.js exports.

declare module "apcach" {
  export type ApcachColor = {
    lightness: number;
    chroma: number;
    hue: number;
    alpha: number;
    colorSpace: "p3" | "srgb";
    contrastConfig: unknown;
  };

  export type ContrastConfig = {
    cr: number;
    bgColor: string | "apcach";
    fgColor: string | "apcach";
    contrastModel: "apca" | "wcag";
    searchDirection: "auto" | "lighter" | "darker";
  };

  export type ContrastModel = "apca" | "wcag";
  export type SearchDirection = "auto" | "lighter" | "darker";

  export function apcach(
    contrast: number | ContrastConfig,
    chroma: number | ((c: ApcachColor) => number),
    hue?: number,
    alpha?: number,
    colorSpace?: "p3" | "srgb"
  ): ApcachColor;

  export function apcachToCss(
    color: ApcachColor,
    format?: "oklch" | "rgb" | "hex" | "p3" | "figma-p3"
  ): string;

  export function calcContrast(
    fg: string,
    bg: string,
    contrastModel?: ContrastModel,
    colorSpace?: "p3" | "srgb"
  ): number;

  export function crTo(
    bgColor: string,
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function crToBg(
    bgColor: string,
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function crToBgBlack(
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function crToBgWhite(
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function crToFg(
    fgColor: string,
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function crToFgBlack(
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function crToFgWhite(
    cr: number,
    contrastModel?: ContrastModel,
    searchDirection?: SearchDirection
  ): ContrastConfig;

  export function cssToApcach(
    cssColor: string,
    antagonist: { fg?: string; bg?: string },
    colorSpace?: "p3" | "srgb",
    contrastModel?: ContrastModel
  ): ApcachColor;

  export function inColorSpace(
    color: ApcachColor | string,
    colorSpace?: "p3" | "srgb"
  ): boolean;

  export function maxChroma(
    chromaCap?: number
  ): (c: ApcachColor) => number;

  export function setChroma(color: ApcachColor, c: number): ApcachColor;
  export function setContrast(color: ApcachColor, cr: number): ApcachColor;
  export function setHue(color: ApcachColor, h: number): ApcachColor;
}
