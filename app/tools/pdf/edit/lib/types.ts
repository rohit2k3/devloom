export const RENDER_SCALE = 1.5;

export type Tool =
  | "select"
  | "text"
  | "edit-text"
  | "draw"
  | "signature"
  | "image"
  | "highlight"
  | "erase";

export interface PageDims {
  width: number;
  height: number;
}

export interface PageImage {
  index: number;
  url: string;
}

export interface TextAnnotation {
  id: string;
  type: "text";
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  text: string;
  fontSize: number;
  fontFamily?: string;
  fontWeight?: "bold" | "normal";
  fontStyle?: "italic" | "normal";
  color: string;
  cover?: { x: number; y: number; width: number; height: number };
}

export interface ImageAnnotation {
  id: string;
  type: "image";
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  kind: "signature" | "upload";
}

export interface RectAnnotation {
  id: string;
  type: "rect";
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  opacity: number;
  kind: "highlight" | "erase";
}

export type Annotation = TextAnnotation | ImageAnnotation | RectAnnotation;

export interface Stroke {
  id: string;
  pageIndex: number;
  color: string;
  width: number;
  points: number[];
}
