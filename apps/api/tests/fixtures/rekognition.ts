import type { Label } from "@aws-sdk/client-rekognition";

export const HIERARCHICAL_DOG_LABELS: Label[] = [
  { Name: "Animal", Confidence: 99.5, Parents: [] },
  { Name: "Mammal", Confidence: 99.1, Parents: [{ Name: "Animal" }] },
  { Name: "Dog", Confidence: 98.4, Parents: [{ Name: "Animal" }, { Name: "Mammal" }] },
  {
    Name: "Golden Retriever",
    Confidence: 95.25,
    Parents: [{ Name: "Dog" }, { Name: "Mammal" }],
  },
  { Name: "Outdoors", Confidence: 94.0, Parents: [] },
  { Name: "Park", Confidence: 91.1, Parents: [{ Name: "Outdoors" }] },
  { Name: "Grass", Confidence: 72.0, Parents: [] }, // Below 80% threshold
];

export const LOW_CONFIDENCE_LABELS: Label[] = [
  { Name: "Blur", Confidence: 45.0, Parents: [] },
  { Name: "Abstract", Confidence: 55.5, Parents: [] },
];

export const SPECIAL_CHAR_LABELS: Label[] = [
  { Name: "Café & Espresso!", Confidence: 96.0, Parents: [] },
  { Name: "Dog --- @@@ --- Cat", Confidence: 92.5, Parents: [] },
];

export const EMPTY_LABELS: Label[] = [];
