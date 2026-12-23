const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nx', {
  http: (url, opt) => ipcRenderer.invoke('http', url, opt),
  ym: (cmd, arg) => ipcRenderer.invoke('ym', cmd, arg),
  ytm: (q) => ipcRenderer.invoke('ytm', q),
  img: (url) => ipcRenderer.invoke('img', url),
  win: (a) => ipcRenderer.send('win', a),
  onMax: (cb) => ipcRenderer.on('max', (_, v) => cb(v)),
  auth: (url, redirect) => ipcRenderer.invoke('auth', url, redirect),
  presence: (d) => ipcRenderer.send('presence', d),
  discordMe: () => ipcRenderer.invoke('discord-me'),
  onDiscordUser: (cb) => ipcRenderer.on('discord-user', (_, u) => cb(u)),
});
