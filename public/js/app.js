// ===== Drone Manager Frontend =====

const API = '/api/drones';
let editingId = null;

// ------ API calls ------
async function fetchDrones(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k,v]) => { if (v) params.set(k, v); });
  const res = await fetch(`${API}?${params}`);
  const json = await res.json();
  return json.data || [];
}

async function getDrone(id) {
  const res = await fetch(`${API}/${id}`);
  const json = await res.json();
  return json.data;
}

async function saveDrone(data) {
  const url = editingId ? `${API}/${editingId}` : API;
  const method = editingId ? 'PUT' : 'POST';
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

async function deleteDrone(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  return res.json();
}

// ------ Render ------
function renderTable(drones) {
  const tbody = document.getElementById('drone-tbody');
  tbody.innerHTML = drones.map(d => {
    const batteryColor = d.battery > 60 ? 'var(--success)' : d.battery > 20 ? 'var(--warning)' : 'var(--danger)';
    return `
      <tr>
        <td><strong>${esc(d.name)}</strong></td>
        <td>${esc(d.model)}</td>
        <td><span class="status-badge ${d.status}">${statusLabel(d.status)}</span></td>
        <td>
          <div class="battery-bar">
            <span>${d.battery}%</span>
            <div class="battery-track"><div class="battery-fill" style="width:${d.battery}%;background:${batteryColor}"></div></div>
          </div>
        </td>
        <td>${d.altitude ?? 0}m</td>
        <td>${d.speed ?? 0}m/s</td>
        <td>${d.last_flight || '-'}</td>
        <td class="actions-cell">
          <button class="btn btn-primary btn-sm" onclick="editDrone(${d.id})">✏️</button>
          <button class="btn btn-danger btn-sm" onclick="confirmDelete(${d.id}, '${esc(d.name)}')">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

function renderStats(drones) {
  const total = drones.length;
  const counts = { idle: 0, flying: 0, charging: 0, maintenance: 0, offline: 0 };
  drones.forEach(d => { if (counts[d.status] !== undefined) counts[d.status]++; });

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-flying').textContent = counts.flying;
  document.getElementById('stat-charging').textContent = counts.charging;
  document.getElementById('stat-idle').textContent = counts.idle;
}

// ------ Modal ------
function openModal(drone = null) {
  editingId = drone ? drone.id : null;
  document.getElementById('modal-title').textContent = drone ? '编辑无人机' : '添加无人机';
  document.getElementById('form-name').value = drone ? drone.name : '';
  document.getElementById('form-model').value = drone ? drone.model : '';
  document.getElementById('form-status').value = drone ? drone.status : 'idle';
  document.getElementById('form-battery').value = drone ? drone.battery : 100;
  document.getElementById('form-altitude').value = drone ? drone.altitude : 0;
  document.getElementById('form-speed').value = drone ? drone.speed : 0;
  document.getElementById('form-lat').value = drone ? drone.latitude : 0;
  document.getElementById('form-lng').value = drone ? drone.longitude : 0;
  document.getElementById('form-last-flight').value = drone ? drone.last_flight || '' : '';
  document.getElementById('form-notes').value = drone ? drone.notes || '' : '';
  document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  editingId = null;
}

async function editDrone(id) {
  const drone = await getDrone(id);
  if (drone) openModal(drone);
}

let deleteTarget = null;
function confirmDelete(id, name) {
  deleteTarget = id;
  document.getElementById('delete-name').textContent = name;
  document.getElementById('delete-overlay').classList.add('active');
}

function closeDelete() {
  deleteTarget = null;
  document.getElementById('delete-overlay').classList.remove('active');
}

async function doDelete() {
  if (!deleteTarget) return;
  const res = await deleteDrone(deleteTarget);
  closeDelete();
  if (res.success) {
    showToast('删除成功 ✅', 'success');
    loadData();
  } else {
    showToast('删除失败: ' + (res.error || '未知错误'), 'error');
  }
}

// ------ Form Submit ------
async function handleSubmit(e) {
  e.preventDefault();
  const data = {
    name: document.getElementById('form-name').value.trim(),
    model: document.getElementById('form-model').value.trim(),
    status: document.getElementById('form-status').value,
    battery: Number(document.getElementById('form-battery').value),
    altitude: Number(document.getElementById('form-altitude').value),
    speed: Number(document.getElementById('form-speed').value),
    latitude: Number(document.getElementById('form-lat').value),
    longitude: Number(document.getElementById('form-lng').value),
    last_flight: document.getElementById('form-last-flight').value || null,
    notes: document.getElementById('form-notes').value.trim() || null,
  };

  if (!data.name || !data.model) {
    showToast('名称和型号不能为空', 'error');
    return;
  }

  const res = await saveDrone(data);
  if (res.success) {
    showToast(editingId ? '更新成功 ✅' : '添加成功 ✅', 'success');
    closeModal();
    loadData();
  } else {
    showToast('保存失败: ' + (res.error || '未知错误'), 'error');
  }
}

// ------ Load & Filter ------
async function loadData() {
  const filters = {
    status: document.getElementById('filter-status').value,
    search: document.getElementById('filter-search').value.trim(),
  };
  const drones = await fetchDrones(filters);
  renderTable(drones);
  renderStats(drones);
}

function resetFilters() {
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-search').value = '';
  loadData();
}

// ------ Toast ------
function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type} show`;
  setTimeout(() => el.classList.remove('show'), 3000);
}

// ------ Utilities ------
function esc(s) {
  if (!s) return '';
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function statusLabel(s) {
  const map = { idle: '待命', flying: '飞行中', charging: '充电中', maintenance: '维护中', offline: '离线' };
  return map[s] || s;
}

// ------ Init ------
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  // Auto-refresh every 10 seconds
  setInterval(loadData, 10000);
});
