const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow () {
  const win = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 420,
    minHeight: 500,
    title: 'AstucesCraft',
    backgroundColor: '#1a2b1e',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true }
  });
  win.loadFile(path.join(__dirname, 'www', 'AstucesCraft.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
