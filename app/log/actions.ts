"use server";

import { saveHike as dbSaveHike } from "@/lib/data";

export type HikeInput = {
  date: string;
  milesCovered: number;
  rating: number;
  perceivedDifficulty: string;
  comments: string;
  trailIds: number[];
  sightings: { speciesId: number; notes: string }[];
};

export type SaveResult = { ok: true; message: string } | { ok: false; error: string };

export async function saveHike(input: HikeInput): Promise<SaveResult> {
  if (input.trailIds.length < 1) return { ok: false, error: "Add at least one trail." };
  if (!input.date) return { ok: false, error: "Pick the date you hiked." };
  if (!(input.milesCovered > 0)) return { ok: false, error: "Enter the miles you covered." };
  if (input.rating < 1 || input.rating > 5) return { ok: false, error: "Choose a rating from 1 to 5." };

  const result = await dbSaveHike(input);
  if (!result.ok) {
    return { ok: false, error: result.error || "Failed to save hike" };
  }
  return { ok: true, message: result.message || "Hike saved successfully!" };
}
