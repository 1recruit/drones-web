# 🛸 无人机控制中心

一个简单好用的无人机管理后台，支持添加、编辑、删除、查询和状态筛选。

## Vercel 在线版

[https://drones-web-vert.vercel.app](https://drones-web-vert.vercel.app)

## 功能

- 📋 无人机列表（名称、型号、状态、电量、高度、速度）
- 🔍 按状态筛选 / 模糊搜索
- ➕ 添加新无人机
- ✏️ 编辑无人机信息
- 🗑️ 删除无人机
- 📊 顶部统计卡片
- 🌙 深色主题
- ⚡ 自动刷新

## 本地运行

```bash
npm install
npm start
```

打开 http://localhost:3000

## 部署到 Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/1recruit/drones-web)

## API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/drones | 获取列表（?status=&search=） |
| GET | /api/drones/:id | 获取单个 |
| POST | /api/drones | 新增 |
| PUT | /api/drones/:id | 更新 |
| DELETE | /api/drones/:id | 删除 |

## 技术栈

- Node.js + Express
- Vercel Serverless Functions
- 纯前端：原生 JS + CSS 深色主题
