const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'drones.json');

// In-memory store
let drones = [];
let nextId = 1;

function load() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      drones = JSON.parse(raw);
      nextId = drones.reduce((max, d) => Math.max(max, d.id || 0), 0) + 1;
    }
  } catch (e) {
    console.warn('⚠️ 数据文件损坏，重新初始化');
    drones = [];
    nextId = 1;
  }
}

function save() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(drones, null, 2), 'utf-8');
}

// ===== CRUD Operations =====

function getAllDrones(filters = {}) {
  let result = [...drones];

  if (filters.status) {
    result = result.filter(d => d.status === filters.status);
  }
  if (filters.search) {
    const s = filters.search.toLowerCase();
    result = result.filter(d =>
      d.name.toLowerCase().includes(s) ||
      (d.notes && d.notes.toLowerCase().includes(s))
    );
  }
  if (filters.model) {
    result = result.filter(d => d.model.toLowerCase().includes(filters.model.toLowerCase()));
  }
  if (filters.battery_min !== undefined) {
    result = result.filter(d => d.battery >= Number(filters.battery_min));
  }

  result.sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
  return result;
}

function getDroneById(id) {
  return drones.find(d => d.id === id) || null;
}

function createDrone(data) {
  const now = new Date().toLocaleString('zh-CN', { hour12: false });
  const drone = {
    id: nextId++,
    name: data.name,
    model: data.model,
    status: data.status || 'idle',
    battery: data.battery ?? 100,
    speed: data.speed ?? 0,
    altitude: data.altitude ?? 0,
    latitude: data.latitude ?? 0,
    longitude: data.longitude ?? 0,
    last_flight: data.last_flight || null,
    notes: data.notes || null,
    created_at: now,
    updated_at: now,
  };
  drones.push(drone);
  save();
  return drone;
}

function updateDrone(id, data) {
  const idx = drones.findIndex(d => d.id === id);
  if (idx === -1) return null;

  const fields = ['name','model','status','battery','speed','altitude','latitude','longitude','last_flight','notes'];
  for (const f of fields) {
    if (data[f] !== undefined) {
      drones[idx][f] = data[f];
    }
  }
  drones[idx].updated_at = new Date().toLocaleString('zh-CN', { hour12: false });
  save();
  return drones[idx];
}

function deleteDrone(id) {
  const idx = drones.findIndex(d => d.id === id);
  if (idx === -1) return false;
  drones.splice(idx, 1);
  save();
  return true;
}

// Seed sample data
function seedIfEmpty() {
  load();
  if (drones.length === 0) {
    const samples = [
      { name: '天际-1号', model: 'DJI Mavic 3 Pro', status: 'idle', battery: 95, speed: 0, altitude: 0, notes: '主力航拍机，搭载哈苏相机' },
      { name: '探索者-A', model: 'DJI Mini 4 Pro', status: 'flying', battery: 72, speed: 12.5, altitude: 80, latitude: 39.9042, longitude: 116.4074, last_flight: '2026-06-03 16:20', notes: '正在执行区域巡检任务' },
      { name: '哨兵-01', model: 'Autel EVO Lite+', status: 'charging', battery: 45, speed: 0, altitude: 0, notes: '充电中，预计30分钟完成' },
      { name: '侦察者-B', model: 'DJI Air 3', status: 'maintenance', battery: 30, speed: 0, altitude: 0, notes: '螺旋桨有磨损，更换中' },
      { name: '巡天-3号', model: 'DJI Matrice 350 RTK', status: 'offline', battery: 0, speed: 0, altitude: 0, last_flight: '2026-05-28 09:15', notes: '固件升级失败，待返厂检修' },
    ];
    for (const s of samples) {
      createDrone(s);
    }
    console.log('✅ 已插入示例无人机数据');
  }
}

// Initial load
load();

module.exports = { getAllDrones, getDroneById, createDrone, updateDrone, deleteDrone, seedIfEmpty };
