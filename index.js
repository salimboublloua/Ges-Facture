const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');

const app = express();
app.use(cors());
app.use(express.json());

// 📁 إنشاء مجلد database إذا لم يكن موجودًا
const dbDir = path.join(__dirname, '..', 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// 📦 قراءة اسم الشركة
let selectedDbName = 'entreprise1';
const entreprisePath = path.join(__dirname, '..', 'entreprise.tmp');
if (fs.existsSync(entreprisePath)) {
  selectedDbName = fs.readFileSync(entreprisePath, 'utf-8').trim();
}

// 🗂 تحديد مسار قاعدة البيانات
const dbPath = path.join(dbDir, selectedDbName + '.sqlite');

// ✅ إنشاء ملف قاعدة البيانات إن لم يكن موجودًا
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, '');
}

const db = new sqlite3.Database(dbPath, err => {
  if (err) console.error(err.message);
  else console.log("✅ Connecté à", selectedDbName);
});

// ✅ Test route
app.get('/', (req, res) => res.send('✅ API OK'));
app.listen(3000, () => console.log("🚀 API en marche sur http://localhost:3000"));