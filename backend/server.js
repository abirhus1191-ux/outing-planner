// Express + SQLite backend for Outing Planner (Railway-ready)
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Database path (Railway volume recommended at /data)
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, "db.sqlite");
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`PRAGMA journal_mode = WAL`);
  db.run(`PRAGMA busy_timeout = 5000`);
  db.run(`CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY)`);
  db.run(`CREATE TABLE IF NOT EXISTS availability (
    name TEXT NOT NULL,
    date TEXT NOT NULL,
    PRIMARY KEY (name, date),
    FOREIGN KEY (name) REFERENCES users(name) ON DELETE CASCADE
  )`);
});

const COLOURS = ["#ef4444","#f97316","#f59e0b","#eab308","#84cc16","#22c55e","#10b981","#14b8a6","#06b6d4","#3b82f6","#6366f1","#8b5cf6","#a855f7","#d946ef","#ec4899","#f43f5e"];
const colourFor = (name) => { let h=0; for (let c of name) h=(h*31 + c.charCodeAt(0))>>>0; return COLOURS[h%COLOURS.length]; };

app.get("/health", (_req, res)=>res.status(200).send("OK"));

app.post("/api/login", (req,res)=>{
  const name = (req.body?.name||"").trim();
  if(!name) return res.status(400).json({error:"name required"});
  db.run(`INSERT OR IGNORE INTO users(name) VALUES (?)`, name, (err)=>{
    if(err) return res.status(500).json({error:"db error"});
    res.json({ok:true, name, colour: colourFor(name)});
  });
});

app.get("/api/availability", (_req,res)=>{
  db.all(`SELECT name, date FROM availability ORDER BY date, name`, [], (err, rows)=>{
    if(err) return res.status(500).json({error:"db error"});
    res.json(rows.map(r=>({name:r.name, date:r.date, colour: colourFor(r.name)})));
  });
});

app.post("/api/availability", (req,res)=>{
  const name = (req.body?.name||"").trim();
  const date = (req.body?.date||"").trim();
  if(!name || !date) return res.status(400).json({error:"name and date required"});
  db.run(`INSERT OR IGNORE INTO users(name) VALUES (?)`, name, (err)=>{
    if(err) return res.status(500).json({error:"db error"});
    db.get(`SELECT 1 FROM availability WHERE name=? AND date=?`, [name,date], (err,row)=>{
      if(err) return res.status(500).json({error:"db error"});
      const finish=()=>db.all(`SELECT name,date FROM availability ORDER BY date,name`,[],(e,rows)=>{
        if(e) return res.status(500).json({error:"db error"});
        res.json(rows.map(r=>({name:r.name, date:r.date, colour: colourFor(r.name)})));
      });
      if(row){
        db.run(`DELETE FROM availability WHERE name=? AND date=?`, [name,date], (e)=>{
          if(e) return res.status(500).json({error:"db error"});
          finish();
        });
      }else{
        db.run(`INSERT INTO availability(name,date) VALUES(?,?)`, [name,date], (e)=>{
          if(e) return res.status(500).json({error:"db error"});
          finish();
        });
      }
    });
  });
});

const buildDir = path.join(__dirname, "build");
if (fs.existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.get("*", (_req, res) => res.sendFile(path.join(buildDir, "index.html")));
} else {
  console.warn("⚠️ Frontend build not found; API only.");
}

app.listen(PORT, "0.0.0.0", ()=>console.log(`✅ Server on 0.0.0.0:${PORT}`));
