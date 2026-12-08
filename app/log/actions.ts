"use server";

import { saveHike as dbSaveHike } from "@/lib/data";
import { revalidatePath } from "next/cache";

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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { ok: false, error: "Pick the date you hiked." };
  if (!(Number.isFinite(input.milesCovered) && input.milesCovered > 0 && input.milesCovered < 1000)) return { ok: false, error: "Enter the miles you covered." };
  if (!(Number.isInteger(input.rating) && input.rating >= 1 && input.rating <= 5)) return { ok: false, error: "Choose a rating from 1 to 5." };
  if (!input.trailIds.every((id) => Number.isInteger(id) && id > 0)) return { ok: false, error: "Pick valid trails." };
  if (!input.sightings.every((s) => Number.isInteger(s.speciesId) && s.speciesId > 0)) return { ok: false, error: "Pick valid wildlife." };
  if (!["Easy", "Moderate", "Hard", "Extreme"].includes(input.perceivedDifficulty)) return { ok: false, error: "Choose how it felt." };

  const result = await dbSaveHike(input);
  if (!result.ok) {
    return { ok: false, error: result.error || "Failed to save hike" };
  }
  revalidatePath("/");
  revalidatePath("/profile");
  revalidatePath("/trails");
  revalidatePath("/parks");
  return { ok: true, message: result.message || "Hike saved successfully!" };
}
