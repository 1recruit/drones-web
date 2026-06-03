// Vercel Serverless Function — 共享内存数据（单实例冷启动时有效）
// 注意：Vercel Serverless 是无状态的，每次冷启动重新加载种子数据。
// 如果要持久化，建议接 Vercel KV 或 Supabase。

const express = require('express');
const app = express();

app.use(express.json());

// ===== 内存数据库 =====
let drones = [];
let nextId = 1;

function seed() {
  if (drones.length > 0) return;
  const samples = [
    { name: '天际-1号', model: 'DJI Mavic 3 Pro', status: 'idle', battery: 95, speed: 0, altitude: 0, notes: '主力航拍机，搭载哈苏相机' },
    { name: '探索者-A', model: 'DJI Mini 4 Pro', status: 'flying', battery: 72, speed: 12.5, altitude: 80, latitude: 39.9042, longitude: 116.4074, last_flight: '2026-06-03 16:20', notes: '正在执行区域巡检任务' },
    { name: '哨兵-01', model: 'Autel EVO Lite+', status: 'charging', battery: 45, speed: 0, altitude: 0, notes: '充电中，预计30分钟完成' },
    { name: '侦察者-B', model: 'DJI Air 3', status: 'maintenance', battery: 30, speed: 0, altitude: 0, notes: '螺旋桨有磨损，更换中' },
    { name: '巡天-3号', model: 'DJI Matrice 350 RTK', status: 'offline', battery: 0, speed: 0, altitude: 0, last_flight: '2026-05-28 09:15', notes: '固件升级失败，待返厂检修' },
  ];
  const now = new Date().toLocaleString('zh-CN', { hour12: false });
  for (const s of samples) {
    drones.push({ id: nextId++, ...s, created_at: now, updated_at: now });
  }
}

seed();

// ===== API 路由 =====
app.get('/api/drones', (req, res) => {
  let result = [...drones];
  if (req.query.status) result = result.filter(d => d.status === req.query.status);
  if (req.query.search) {
    const s = req.query.search.toLowerCase();
    result = result.filter(d => d.name.toLowerCase().includes(s) || (d.notes || '').toLowerCase().includes(s));
  }
  result.sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
  res.json({ success: true, data: result });
});

app.get('/api/drones/:id', (req, res) => {
  const d = drones.find(x => x.id === Number(req.params.id));
  if (!d) return res.status(404).json({ success: false, error: '不存在' });
  res.json({ success: true, data: d });
});

app.post('/api/drones', (req, res) => {
  const { name, model } = req.body;
  if (!name || !model) return res.status(400).json({ success: false, error: '名称和型号必填' });
  const now = new Date().toLocaleString('zh-CN', { hour12: false });
  const drone = {
    id: nextId++,
    name, model,
    status: req.body.status || 'idle',
    battery: req.body.battery ?? 100,
    speed: req.body.speed ?? 0,
    altitude: req.body.altitude ?? 0,
    latitude: req.body.latitude ?? 0,
    longitude: req.body.longitude ?? 0,
    last_flight: req.body.last_flight || null,
    notes: req.body.notes || null,
    created_at: now,
    updated_at: now,
  };
  drones.push(drone);
  res.status(201).json({ success: true, data: drone });
});

app.put('/api/drones/:id', (req, res) => {
  const idx = drones.findIndex(d => d.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, error: '不存在' });
  const fields = ['name','model','status','battery','speed','altitude','latitude','longitude','last_flight','notes'];
  for (const f of fields) {
    if (req.body[f] !== undefined) drones[idx][f] = req.body[f];
  }
  drones[idx].updated_at = new Date().toLocaleString('zh-CN', { hour12: false });
  res.json({ success: true, data: drones[idx] });
});

app.delete('/api/drones/:id', (req, res) => {
  const idx = drones.findIndex(d => d.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, error: '不存在' });
  drones.splice(idx, 1);
  res.json({ success: true, message: '删除成功' });
});

// ===== 导出为 Vercel Serverless =====
module.exports = app;
