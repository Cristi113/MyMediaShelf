const Database = require('better-sqlite3');
const db = new Database('app.db');

db.exec(`
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS items(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  type  TEXT CHECK(type IN ('movie','book','game','anime')) NOT NULL,
  year  INTEGER,
  status TEXT CHECK(status IN ('planned','watching','watched','reading','playing','completed')) DEFAULT 'planned',
  favorite INTEGER DEFAULT 0,
  rating INTEGER CHECK(rating BETWEEN 1 AND 10),
  comment TEXT
);

CREATE TABLE IF NOT EXISTS tags(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS item_tags(
  item_id INTEGER NOT NULL,
  tag_id  INTEGER NOT NULL,
  PRIMARY KEY(item_id, tag_id),
  FOREIGN KEY(item_id) REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY(tag_id)  REFERENCES tags(id)  ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lists(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS list_items(
  list_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  PRIMARY KEY(list_id, item_id),
  FOREIGN KEY(list_id) REFERENCES lists(id) ON DELETE CASCADE,
  FOREIGN KEY(item_id) REFERENCES items(id) ON DELETE CASCADE
);
`);

const countItems = db.prepare('SELECT COUNT(*) as c FROM items').get().c;
if (countItems === 0) {
  const insertItem = db.prepare('INSERT INTO items(title,type,year,status,favorite,rating,comment) VALUES (?,?,?,?,?,?,?)');
  insertItem.run('Interstellar','movie',2014,'watched',1,10,'Masterpiece');
  insertItem.run('Demon Slayer','anime',2019,'watching',1,9,'Ufotable 🔥');
  insertItem.run('The Witcher 3','game',2015,'planned',0,null,'To play');
  const insertTag = db.prepare('INSERT OR IGNORE INTO tags(name) VALUES (?)');
  ['sci-fi','fantasy','action','adventure'].forEach(t => insertTag.run(t));
}

module.exports = db;