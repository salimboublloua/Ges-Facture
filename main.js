const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');
require('@electron/remote/main').initialize();

function getEntrepriseName() {
  const entrepriseStoragePath = path.join(__dirname, 'entreprise.tmp');
  if (fs.existsSync(entrepriseStoragePath)) {
    return fs.readFileSync(entrepriseStoragePath, 'utf-8').trim();
  }
  return 'entreprise1'; // valeur par défaut
}

function createWindow() {
  process.env.ENTREPRISE = getEntrepriseName();

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true // nécessaire pour @electron/remote
    }
  });

  require('@electron/remote/main').enable(win.webContents);

  const entrepriseStoragePath = path.join(__dirname, 'entreprise.tmp');
  const pageToLoad = fs.existsSync(entrepriseStoragePath)
    ? 'frontend/login.html'
    : 'frontend/select-entreprise-liste.html';

  win.loadFile(path.join(__dirname, pageToLoad));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


// ✅ Login
ipcMain.handle('login-attempt', async (event, { username, password }) => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);

    db.get(
      'SELECT * FROM utilisateurs WHERE username = ? AND password = ?',
      [username, password],
      (err, row) => {
        if (err) {
          console.error("Erreur SQLite:", err.message);
          resolve({ success: false });
        } else {
          resolve({ success: !!row });
        }
      }
    );
  });
});


// ✅ Get All Users
ipcMain.handle('get-users', () => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);
    db.all('SELECT * FROM utilisateurs', (err, rows) => {
      if (err) {
        console.error(err);
        resolve([]);
      } else {
        resolve(rows);
      }
    });
  });
});

// ✅ Get User by ID
ipcMain.handle('get-user-by-id', (event, id) => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);
    db.get('SELECT * FROM utilisateurs WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error(err);
        resolve(null);
      } else {
        resolve(row);
      }
    });
  });
});

// ✅ Save or Update User
ipcMain.handle('save-user', (event, user) => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);

    if (user.id) {
      const query = `
        UPDATE utilisateurs
        SET username = ?, password = ?, nom_complet = ?, email = ?, role = ?
        WHERE id = ?
      `;
      const params = [user.username, user.password, user.nom_complet, user.email, user.role, user.id];
      db.run(query, params, function (err) {
        if (err) console.error(err);
        resolve();
      });
    } else {
      const query = `
        INSERT INTO utilisateurs (username, password, nom_complet, email, role)
        VALUES (?, ?, ?, ?, ?)
      `;
      const params = [user.username, user.password, user.nom_complet, user.email, user.role];
      db.run(query, params, function (err) {
        if (err) console.error(err);
        resolve();
      });
    }
  });
});

// ✅ Delete User
ipcMain.handle('delete-user', (event, id) => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);
    db.run('DELETE FROM utilisateurs WHERE id = ?', [id], function (err) {
      if (err) console.error(err);
      resolve();
    });
  });
});