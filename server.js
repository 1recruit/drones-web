// 本地开发模式入口
// Vercel 部署使用 api/index.js 作为 Serverless Function

const app = require('./api/index');
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`
  ┌──────────────────────────────────────┐
  │  🛸 无人机控制中心已启动             │
  │  地址: http://localhost:${PORT}      │
  │  API:  http://localhost:${PORT}/api  │
  └──────────────────────────────────────┘
  `);
});
