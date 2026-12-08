import db, { initializeDatabase } from "./db";

export type Difficulty = "Easy" | "Moderate" | "Hard";
export type TrailType = "Loop" | "Out and back" | "Point to point";

export type Permit = { id: number; name: string; issuingAgency: string; cost: number };

export type Park = {
  id: number;
  name: string;
  city: string;
  state: string;
  description: string;
  avgRating: number;
  trailCount: number;
  permits: Permit[];
  topo: { cx: number; cy: number; rot: number };
};

export type Trail = {
  id: number;
  parkId: number;
  name: string;
  trailType: TrailType;
  difficulty: Difficulty;
  estTime: number;
  elevation: number;
  distanceMi: number;
  avgRating: number;
  hikesLogged: number;
  accessNotes: string;
  description: string;
  conditions: string[];
  speciesSeen: number[];
  route: string;
  start: [number, number];
  end: [number, number];
  topo: { cx: number; cy: number; rot: number };
};

export type Species = {
  id: number;
  commonName: string;
  scientificName: string;
  category: "Flora" | "Fauna";
  dangerous: boolean;
  endangered: boolean;
  habitat: string;
  behavior: string;
};

export type Hike = {
  id: number;
  date: string;
  milesCovered: number;
  rating: number;
  perceivedDifficulty: "Easy" | "Moderate" | "Hard" | "Extreme";
  comments: string;
  trailIds: number[];
  parkName: string;
};

export type Review = {
  username: string;
  date: string;
  rating: number;
  felt: string;
  text: string;
};

export type Hiker = {
  username: string;
  hikeCount: number;
  totalDistanceWalked: number;
  maxElevationReached: number;
  speciesSpotted: number;
};

export type SaveResult = { ok: boolean; message?: string; error?: string };

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function routeFor(id: number): { route: string; start: [number, number]; end: [number, number] } {
  const start: [number, number] = [50 + (id * 17) % 50, 255 + (id * 13) % 35];
  const end: [number, number] = [270 + (id * 19) % 80, 45 + (id * 11) % 55];
  const mx = 140 + (id * 23) % 70;
  const my = 150 + (id * 7) % 50;
  const [s0, s1] = start;
  const [e0, e1] = end;
  const route = `M${s0} ${s1} C${s0 + 40} ${s1 - 40} ${mx - 50} ${my + 30} ${mx} ${my} S${e0 - 30} ${e1 + 40} ${e0} ${e1}`;
  return { route, start, end };
}

const currentHikerId = 1;

initializeDatabase();
seedDatabase();

export async function getParks(): Promise<Park[]> {
  const parks = db.prepare("SELECT * FROM parks ORDER BY avgRating DESC").all() as Array<{ id: number; name: string; city: string; state: string; description: string; avgRating: number }>;
  return parks.map((p) => {
    const seed = p.id * 12345;
    return {
      ...p,
      city: p.city || "",
      state: p.state || "",
      trailCount: (db.prepare("SELECT COUNT(*) as cnt FROM trails WHERE parkId = ?").get(p.id) as { cnt: number }).cnt,
      permits: [],
      topo: { cx: ((seed % 251) + 50), cy: ((seed % 101) + 50), rot: ((seed % 61) - 30) },
    };
  });
}

export async function getPark(id: number): Promise<Park | undefined> {
  const parks = await getParks();
  return parks.find((p) => p.id === id);
}

export async function getTrails(): Promise<Trail[]> {
  const trails = db.prepare("SELECT * FROM trails ORDER BY name").all() as Array<{ id: number; parkId: number; name: string; description: string; elevation: number; length: number; difficulty: string; route: string; start: string; end: string; topo: string; avgRating: number; accessNotes: string }>;
  const sightingRows = db
    .prepare("SELECT DISTINCT ht.trailId, s.speciesId FROM sightings s JOIN hike_trails ht ON ht.hikeId = s.hikeId")
    .all() as Array<{ trailId: number; speciesId: number }>;
  const map = new Map<number, number[]>();
  for (const row of sightingRows) {
    map.set(row.trailId, [...(map.get(row.trailId) ?? []), row.speciesId]);
  }

  return trails.map((t) => {
    const seed1 = t.id * 12345;
    return {
      id: t.id,
      parkId: t.parkId,
      name: t.name,
      description: t.description,
      elevation: t.elevation,
      distanceMi: t.length,
      difficulty: (t.difficulty as Difficulty) || "Easy",
      ...routeFor(t.id),
      topo: { cx: ((seed1 % 251) + 50), cy: ((seed1 % 101) + 50), rot: ((seed1 % 61) - 30) },
      avgRating: t.avgRating,
      accessNotes: t.accessNotes,
      trailType: (["Loop", "Out and back", "Point to point"] as const)[t.id % 3],
      estTime: Math.ceil(t.length / 2),
      hikesLogged: (db.prepare("SELECT COUNT(DISTINCT hikeId) as cnt FROM hike_trails WHERE trailId = ?").get(t.id) as { cnt: number }).cnt,
      conditions: [],
      speciesSeen: map.get(t.id) ?? [],
    };
  });
}

export async function getTrail(id: number): Promise<Trail | undefined> {
  const trails = await getTrails();
  return trails.find((t) => t.id === id);
}

export async function getTrailsForPark(parkId: number): Promise<Trail[]> {
  const trails = await getTrails();
  return trails.filter((t) => t.parkId === parkId);
}

export async function getSpecies(): Promise<Species[]> {
  const species = db.prepare("SELECT * FROM species ORDER BY commonName").all() as Array<{ id: number; commonName: string; scientificName: string; category: string; description: string }>;
  return species.map((s) => {
    const seed = s.id * 12345;
    return {
      ...s,
      category: (s.category === "Flora" ? "Flora" : "Fauna") as "Flora" | "Fauna",
      dangerous: (seed % 100) > 70,
      endangered: (seed % 100) > 80,
      habitat: "Varies by species",
      behavior: "Active year-round",
    };
  });
}

export async function getSpeciesByIds(ids: number[]): Promise<Species[]> {
  const species = await getSpecies();
  return species.filter((s) => ids.includes(s.id));
}

export async function getHiker(): Promise<Hiker> {
  const hiker = db.prepare("SELECT * FROM hikers WHERE id = ?").get(currentHikerId) as { name: string; hikeCount: number; totalDistanceWalked: number; maxElevationReached: number; speciesSpotted: number } | undefined;
  return {
    username: hiker?.name || "Default Hiker",
    hikeCount: hiker?.hikeCount || 0,
    totalDistanceWalked: hiker?.totalDistanceWalked || 0,
    maxElevationReached: hiker?.maxElevationReached || 0,
    speciesSpotted: hiker?.speciesSpotted || 0,
  };
}

export async function getHikes(): Promise<Hike[]> {
  const hikes = db
    .prepare(
      `SELECT h.id, h.date, h.milesCovered, h.rating, h.perceivedDifficulty, h.comments, h.parkName
       FROM hikes h
       WHERE h.hikerId = ?
       ORDER BY h.date DESC, h.id DESC`
    )
    .all(currentHikerId) as Array<{ id: number; date: string; milesCovered: number; rating: number; perceivedDifficulty: string; comments: string; parkName: string }>;

  return hikes.map((h) => ({
    id: h.id,
    date: formatDate(h.date),
    milesCovered: h.milesCovered,
    rating: h.rating,
    perceivedDifficulty: (h.perceivedDifficulty as "Easy" | "Moderate" | "Hard" | "Extreme") || "Moderate",
    comments: h.comments,
    parkName: h.parkName,
    trailIds: (db.prepare("SELECT trailId FROM hike_trails WHERE hikeId = ? ORDER BY trail_order").all(h.id) as Array<{ trailId: number }>).map((t) => t.trailId),
  }));
}

export async function getRecentSightings(): Promise<Species[]> {
  const sightings = db
    .prepare(
      `SELECT DISTINCT sp.id, sp.commonName, sp.scientificName, sp.category
       FROM sightings s
       JOIN species sp ON s.speciesId = sp.id
       WHERE s.hikeId IN (SELECT id FROM hikes WHERE hikerId = ? ORDER BY date DESC LIMIT 10)
       ORDER BY s.createdAt DESC
       LIMIT 5`
    )
    .all(currentHikerId) as Array<{ id: number; commonName: string; scientificName: string; category: string }>;

  return sightings.map((s) => ({
    ...s,
    category: (s.category === "Flora" ? "Flora" : "Fauna") as "Flora" | "Fauna",
    dangerous: false,
    endangered: false,
    habitat: "",
    behavior: "",
  }));
}

export async function getTrailReviews(trailId: number): Promise<Review[]> {
  const rows = db
    .prepare(
      `SELECT hk.name AS username, h.date, h.rating, h.perceivedDifficulty, h.comments
       FROM hikes h
       JOIN hikers hk ON hk.id = h.hikerId
       WHERE h.comments IS NOT NULL AND h.comments <> ''
         AND h.id IN (SELECT hikeId FROM hike_trails WHERE trailId = ?)
       ORDER BY h.date DESC
       LIMIT 5`
    )
    .all(trailId) as Array<{ username: string; date: string; rating: number | null; perceivedDifficulty: string | null; comments: string }>;

  return rows.map((r) => ({
    username: r.username,
    date: formatDate(r.date),
    rating: r.rating ?? 0,
    felt: (r.perceivedDifficulty ?? "moderate").toLowerCase(),
    text: r.comments,
  }));
}

export async function saveHike(input: {
  date: string;
  milesCovered: number;
  rating: number;
  perceivedDifficulty: string;
  comments: string;
  trailIds: number[];
  sightings: { speciesId: number; notes: string }[];
}): Promise<SaveResult> {
  if (!input.date || input.trailIds.length === 0) {
    return { ok: false, error: "Date and at least one trail are required" };
  }

  const distinctTrailIds = Array.from(new Set(input.trailIds));
  const existing = db
    .prepare(`SELECT COUNT(*) AS c FROM trails WHERE id IN (${distinctTrailIds.map(() => "?").join(",")})`)
    .get(...distinctTrailIds) as { c: number };
  if (existing.c !== distinctTrailIds.length) {
    return { ok: false, error: "One of the selected trails does not exist." };
  }

  const parkName = (() => {
    const park = db
      .prepare("SELECT p.name FROM trails t JOIN parks p ON t.parkId = p.id WHERE t.id = ?")
      .get(input.trailIds[0]) as { name: string } | undefined;
    return park?.name || "Unknown Park";
  })();

  const transaction = db.transaction(() => {
    const insertHike = db.prepare(
      `INSERT INTO hikes (hikerId, date, milesCovered, rating, perceivedDifficulty, comments, parkName)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    const hikeResult = insertHike.run(currentHikerId, input.date, input.milesCovered, input.rating, input.perceivedDifficulty, input.comments, parkName);

    const hikeId = hikeResult.lastInsertRowid;

    for (let i = 0; i < distinctTrailIds.length; i++) {
      db.prepare("INSERT INTO hike_trails (hikeId, trailId, trail_order) VALUES (?, ?, ?)").run(hikeId, distinctTrailIds[i], i + 1);
    }

    for (const sighting of input.sightings) {
      db.prepare("INSERT INTO sightings (hikeId, speciesId, notes) VALUES (?, ?, ?)").run(hikeId, sighting.speciesId, sighting.notes);
    }

    db.prepare(
      `UPDATE hikers SET
        hikeCount = hikeCount + 1,
        totalDistanceWalked = totalDistanceWalked + ?,
        speciesSpotted = (SELECT COUNT(DISTINCT s.speciesId) FROM sightings s JOIN hikes h ON h.id = s.hikeId WHERE h.hikerId = ?)
       WHERE id = ?`
    ).run(input.milesCovered, currentHikerId, currentHikerId);

    const maxElevation = db
      .prepare(
        `SELECT MAX(elevation) as maxElev FROM trails
         WHERE id IN (${distinctTrailIds.map(() => "?").join(",")})`
      )
      .get(...distinctTrailIds) as { maxElev: number } | undefined;

    if (maxElevation?.maxElev) {
      db.prepare("UPDATE hikers SET maxElevationReached = MAX(maxElevationReached, ?) WHERE id = ?").run(maxElevation.maxElev, currentHikerId);
    }
  });

  try {
    transaction();
    return { ok: true, message: "Hike saved successfully!" };
  } catch (err) {
    console.error(err);
    return { ok: false, error: "Could not save the hike. Please try again." };
  }
}

function seedDatabase() {
  const transaction = db.transaction(() => {
    const count = db.prepare("SELECT COUNT(*) as cnt FROM parks").get() as { cnt: number };
    if (count.cnt > 0) return;

    const parks = [
      { name: "Big Bend National Park", city: "Brewster County", state: "TX", description: "Chihuahuan Desert canyons, river overlooks and the Chisos Mountains." },
      { name: "Zion National Park", city: "Springdale", state: "UT", description: "Sandstone cliffs, narrow slot canyons and river walks." },
      { name: "Great Smoky Mountains", city: "Gatlinburg", state: "TN", description: "Misty ridgelines and old-growth forest across two states." },
      { name: "Rocky Mountain National Park", city: "Estes Park", state: "CO", description: "Alpine lakes and tundra above the tree line." },
      { name: "Acadia National Park", city: "Bar Harbor", state: "ME", description: "Granite summits meeting the Atlantic coast." },
      { name: "Glacier National Park", city: "West Glacier", state: "MT", description: "Glacial valleys, high passes and wide alpine meadows." },
    ];

    const parkIds = parks.map((p) =>
      (db.prepare("INSERT INTO parks (name, city, state, description, avgRating) VALUES (?, ?, ?, ?, ?)").run(p.name, p.city, p.state, p.description, 4.5)
        .lastInsertRowid as number)
    );

    const trails = [
      { parkId: parkIds[0], name: "Lost Mine Trail", elevation: 6850, length: 4.8, difficulty: "Moderate" },
      { parkId: parkIds[0], name: "Window View Trail", elevation: 5400, length: 0.3, difficulty: "Easy" },
      { parkId: parkIds[1], name: "Emerald Pools Trail", elevation: 4400, length: 3.2, difficulty: "Easy" },
      { parkId: parkIds[2], name: "Alum Cave Trail", elevation: 6500, length: 10.9, difficulty: "Hard" },
    ];

    trails.forEach((t) => {
      db.prepare(
        "INSERT INTO trails (parkId, name, elevation, length, difficulty, description, accessNotes, route, start, end, topo, avgRating) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(t.parkId, t.name, t.elevation, t.length, t.difficulty, "Great trail", "Check access notes", "M60 280", "60,280", "280,80", "{}",  4.5);
    });

    const species = [
      { commonName: "Greater Roadrunner", scientificName: "Geococcyx californianus", category: "Fauna" },
      { commonName: "Texas Madrone", scientificName: "Arbutus xalapensis", category: "Flora" },
      { commonName: "American Black Bear", scientificName: "Ursus americanus", category: "Fauna" },
      { commonName: "Mexican Long-nosed Bat", scientificName: "Leptonyctelis nivalis", category: "Fauna" },
    ];

    species.forEach((s) => {
      db.prepare("INSERT INTO species (commonName, scientificName, category) VALUES (?, ?, ?)").run(s.commonName, s.scientificName, s.category);
    });

    db.prepare("INSERT INTO hikers (id, name, hikeCount, totalDistanceWalked, maxElevationReached, speciesSpotted) VALUES (?, ?, ?, ?, ?, ?)").run(
      currentHikerId,
      "trailsal",
      3,
      21,
      6850,
      0
    );

    const hikes = [
      {
        date: "2026-11-02",
        milesCovered: 6.9,
        rating: 5,
        perceivedDifficulty: "Moderate",
        comments: "Clear morning, ridge views were worth every switchback.",
        trailIds: [1, 2],
        parkName: "Big Bend",
      },
      {
        date: "2026-10-25",
        milesCovered: 3.2,
        rating: 4,
        perceivedDifficulty: "Easy",
        comments: "",
        trailIds: [3],
        parkName: "Zion",
      },
      { date: "2026-10-11", milesCovered: 10.9, rating: 5, perceivedDifficulty: "Hard", comments: "", trailIds: [4], parkName: "Great Smoky Mountains" },
    ];

    hikes.forEach((h) => {
      const result = db
        .prepare(
          `INSERT INTO hikes (hikerId, date, milesCovered, rating, perceivedDifficulty, comments, parkName)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(currentHikerId, h.date, h.milesCovered, h.rating, h.perceivedDifficulty, h.comments, h.parkName);

      const hikeId = result.lastInsertRowid as number;
      h.trailIds.forEach((trailId, i) => {
        db.prepare("INSERT INTO hike_trails (hikeId, trailId, trail_order) VALUES (?, ?, ?)").run(hikeId, trailId, i + 1);
      });
    });
  });

  transaction.immediate();
}
