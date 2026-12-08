import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "trailbase.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

export function initializeDatabase() {
  try {
    db.exec("PRAGMA foreign_keys = ON");
    db.exec("DROP TABLE IF EXISTS sightings");
    db.exec("DROP TABLE IF EXISTS hike_trails");
    db.exec("DROP TABLE IF EXISTS hikes");
    db.exec("DROP TABLE IF EXISTS hikers");
    db.exec("DROP TABLE IF EXISTS species");
    db.exec("DROP TABLE IF EXISTS trails");
    db.exec("DROP TABLE IF EXISTS parks");
  } catch (e) {
    console.log("Tables didn't exist, creating fresh");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS parks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      city TEXT,
      state TEXT,
      description TEXT,
      avgRating REAL DEFAULT 0,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS trails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parkId INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      elevation INTEGER,
      length REAL,
      difficulty TEXT,
      route TEXT,
      start TEXT,
      end TEXT,
      topo TEXT,
      avgRating REAL DEFAULT 0,
      accessNotes TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parkId) REFERENCES parks(id)
    );

    CREATE TABLE IF NOT EXISTS species (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      commonName TEXT NOT NULL,
      scientificName TEXT NOT NULL,
      category TEXT,
      description TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS hikers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      hikeCount INTEGER DEFAULT 0,
      totalDistanceWalked REAL DEFAULT 0,
      maxElevationReached INTEGER DEFAULT 0,
      speciesSpotted INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS hikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hikerId INTEGER NOT NULL,
      date TEXT NOT NULL,
      milesCovered REAL NOT NULL,
      rating REAL,
      perceivedDifficulty TEXT,
      comments TEXT,
      parkName TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (hikerId) REFERENCES hikers(id)
    );

    CREATE TABLE IF NOT EXISTS hike_trails (
      hikeId INTEGER NOT NULL,
      trailId INTEGER NOT NULL,
      trail_order INTEGER,
      PRIMARY KEY (hikeId, trailId),
      FOREIGN KEY (hikeId) REFERENCES hikes(id),
      FOREIGN KEY (trailId) REFERENCES trails(id)
    );

    CREATE TABLE IF NOT EXISTS sightings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hikeId INTEGER NOT NULL,
      speciesId INTEGER NOT NULL,
      notes TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (hikeId) REFERENCES hikes(id),
      FOREIGN KEY (speciesId) REFERENCES species(id)
    );
  `);
}

export default db;
