// 📦 API utilisateurs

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

ipcMain.handle('save-user', (event, user) => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);
    if (user.id) {
      // تعديل مستخدم
      const query = \`
        UPDATE utilisateurs
        SET username = ?, password = ?, nom_complet = ?, email = ?, role = ?
        WHERE id = ?
      \`;
      const params = [user.username, user.password, user.nom_complet, user.email, user.role, user.id];
      db.run(query, params, function(err) {
        if (err) console.error(err);
        resolve();
      });
    } else {
      // إضافة مستخدم جديد
      const query = \`
        INSERT INTO utilisateurs (username, password, nom_complet, email, role)
        VALUES (?, ?, ?, ?, ?)
      \`;
      const params = [user.username, user.password, user.nom_complet, user.email, user.role];
      db.run(query, params, function(err) {
        if (err) console.error(err);
        resolve();
      });
    }
  });
});

ipcMain.handle('delete-user', (event, id) => {
  return new Promise((resolve, reject) => {
    const dbPath = path.join(__dirname, 'database', process.env.ENTREPRISE + '.sqlite');
    const db = new sqlite3.Database(dbPath);
    db.run('DELETE FROM utilisateurs WHERE id = ?', [id], function(err) {
      if (err) console.error(err);
      resolve();
    });
  });
});