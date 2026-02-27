const { app, BrowserWindow, globalShortcut, clipboard, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Garantir que apenas uma instância rode
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  return;
}

// Configurar Banco de Dados SQLite
const dbPath = path.join(app.getPath('userData'), 'clipboard.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS clipboard (
    id TEXT PRIMARY KEY, 
    type TEXT, 
    content TEXT, 
    is_favorite INTEGER DEFAULT 0, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

let mainWindow;
let tray;
let lastText = '';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 360, 
    height: 500,
    frame: false, 
    transparent: true, 
    alwaysOnTop: true, 
    skipTaskbar: true, 
    show: false,
    webPreferences: { 
      nodeIntegration: true, 
      contextIsolation: false 
    }
  });
  mainWindow.loadFile('index.html');
  mainWindow.on('blur', () => mainWindow.hide());
}

app.whenReady().then(() => {
  createWindow();
  
  // Criar ícone de bandeja (System Tray)
  const icon = nativeImage.createEmpty(); // Em produção, use um arquivo de ícone real
  tray = new Tray(icon);
  tray.setToolTip('Linux Clipboard History');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Mostrar Histórico (Super+V)', click: () => mainWindow.show() },
    { label: 'Sair', click: () => app.quit() }
  ]));

  // Registrar atalho global
  globalShortcut.register('Super+V', () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
  });

  // Monitorar a área de transferência a cada 500ms
  setInterval(() => {
    const text = clipboard.readText();
    if (text && text !== lastText) {
      lastText = text;
      const id = Date.now().toString();
      
      // Evitar duplicatas consecutivas
      db.get("SELECT content FROM clipboard ORDER BY created_at DESC LIMIT 1", (err, row) => {
        if (!row || row.content !== text) {
          db.run("INSERT INTO clipboard (id, type, content) VALUES (?, 'text', ?)", [id, text]);
          if (mainWindow) mainWindow.webContents.send('update-history');
        }
      });
    }
  }, 500);
});

// IPC: Comunicação entre o Frontend (HTML/JS) e o Backend (SQLite/Electron)
ipcMain.handle('get-history', () => new Promise((resolve, reject) => {
  db.all("SELECT * FROM clipboard ORDER BY created_at DESC LIMIT 30", (err, rows) => err ? reject(err) : resolve(rows));
}));

ipcMain.handle('toggle-favorite', (e, id, isFav) => new Promise((resolve, reject) => {
  db.run("UPDATE clipboard SET is_favorite = ? WHERE id = ?", [isFav ? 1 : 0, id], err => err ? reject(err) : resolve(true));
}));

ipcMain.handle('delete-item', (e, id) => new Promise((resolve, reject) => {
  db.run("DELETE FROM clipboard WHERE id = ?", [id], err => err ? reject(err) : resolve(true));
}));

ipcMain.handle('clear-history', () => new Promise((resolve, reject) => {
  db.run("DELETE FROM clipboard WHERE is_favorite = 0", err => err ? reject(err) : resolve(true));
}));

ipcMain.handle('copy-to-clipboard', (e, text) => {
  lastText = text; // Prevenir que o monitoramento adicione isso novamente
  clipboard.writeText(text);
  mainWindow.hide();
});
