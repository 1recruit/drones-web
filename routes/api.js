const express = require('express');
const router = express.Router();
const db = require('../db');

// 获取所有无人机（支持筛选）
router.get('/', (req, res) => {
  try {
    const drones = db.getAllDrones(req.query);
    res.json({ success: true, data: drones });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取单个无人机
router.get('/:id', (req, res) => {
  try {
    const drone = db.getDroneById(req.params.id);
    if (!drone) return res.status(404).json({ success: false, error: '无人机不存在' });
    res.json({ success: true, data: drone });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 新增无人机
router.post('/', (req, res) => {
  try {
    const { name, model } = req.body;
    if (!name || !model) return res.status(400).json({ success: false, error: '名称和型号必填' });
    const drone = db.createDrone(req.body);
    res.status(201).json({ success: true, data: drone });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 更新无人机
router.put('/:id', (req, res) => {
  try {
    const drone = db.updateDrone(Number(req.params.id), req.body);
    if (!drone) return res.status(404).json({ success: false, error: '无人机不存在' });
    res.json({ success: true, data: drone });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 删除无人机
router.delete('/:id', (req, res) => {
  try {
    const ok = db.deleteDrone(Number(req.params.id));
    if (!ok) return res.status(404).json({ success: false, error: '无人机不存在' });
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
