# 香港 SFC 持牌公司新拿牌与趋势分析大屏 (HK SFC License Analytics Hub)

基于香港证监会 (HKSFC) 持牌法团公开名录数据构建的专业数据智能分析系统。深入追踪自 2003 年《证券及期货条例》(SFO) 实施以来，全港 3,600+ 持牌机构按年、按月的获牌节奏、牌照结构变迁与宏观金融周期演进。

![Glassmorphism UI](https://img.shields.io/badge/UI-Dark%20Glassmorphism-06B6D4)
![License](https://img.shields.io/badge/License-MIT-10B981)
![Platform](https://img.shields.io/badge/Platform-Vercel%20Ready-000000)

---

## 🌟 核心特性

- **🚀 Vercel 全栈托管 + 云端全局同步**：前端静态页面配合 Vercel Serverless Function (`/api/data`) 与 Vercel Blob，任何人导入最新 Excel 后即刻同步至云端，之后所有访客打开网站都将自动看到最新数据。
- **📊 预置全量真实数据**：开箱即用，已内置香港 SFC 2026 年 12 月最新全量 3,700 家持牌公司完整字段作为默认兜底数据。
- **📥 Excel 动态解析与云端发布**：集成 SheetJS 前端流式解析，连击页面右上角空白区域 3 次即可展开导入面板，支持拖拽或选择任意版本的 `SFC_持牌公司名单_*.xlsx` 文件，解析后自动推送至云端全局生效。
- **🔄 一键数据编译脚本**：提供 `update_data.py`，每次执行爬虫生成最新 Excel 表格后，只需运行一行命令即可自动同步编译为前端静态数据集。
- **📈 深度周期与趋势分析**：
  - **按年维度 (Annual Trend)**：历年新发牌照总数量柱状走势、累计存量总规模曲线、同比增减幅 (YoY)。
  - **1号券商牌 vs 9号资管牌 对比**：清晰呈现香港由传统证券经纪向国际资产管理枢纽的战略重心变迁。
  - **按月维度 (Monthly Granularity)**：月度获批时间序列波动、3个月移动均线 (3-MA) 平滑、交互式区域缩放 (DataZoom)。
  - **审批季节性规律 (Seasonality)**：1~12月各自然月份累计获批聚合，揭示监管机构全年审批节奏。
- **🔍 全维度明细透视与分页检索**：
  - 支持按中央编号 (CEREF)、公司中英文名实时模糊搜索。
  - 支持 1号牌、9号牌、双牌机构、银行系、资产受限机构等多条件过滤。
  - 严格遵循现代 UI 规范的分页组件（支持 10/15/20/50 条每页），支持一键导出过滤后的 CSV。
- **💎 高端暗黑毛玻璃设计**：严格遵循深色模式、Glassmorphism 微光质感、青绿科技渐变色与平滑微动画。

---

## 📁 项目结构

```text
├── index.html          # 主页面 HTML
├── analytics.css       # 现代暗黑毛玻璃 UI/UX 样式规范
├── analytics.js        # 数据分析引擎、Excel 解析与云端同步交互逻辑
├── api/data.js         # Vercel Serverless API（基于 Vercel Blob 实现全局数据读写）
├── package.json        # Node 依赖配置（@vercel/blob）
├── default_data.js     # 预置 3,700 家持牌法团全量真实数据集 (默认兜底数据)
├── update_data.py      # 自动检索最新 Excel 并编译为前端数据源的脚本
├── vercel.json         # Vercel 托管与缓存安全标头配置
├── data/               # 抓取的 SFC 持牌公司名单 Excel 数据归档
└── README.md           # 项目说明文档
```

---

## 🚀 本地运行

无需安装任何繁重依赖，以下任意一种方式均可：

### 方式 1：双击直接运行
直接在浏览器中打开 `index.html` 即可运行。

### 方式 2：使用本地轻量 HTTP 服务
```bash
python3 -m http.server 8080
```
在浏览器中访问 [http://localhost:8080](http://localhost:8080)。

---

## ☁️ 部署到 Vercel 并开启云端全局同步

1. 登录 [Vercel 官网](https://vercel.com)，导入本 GitHub 仓库并完成首次 **Deploy**。
2. 进入该项目的 **Storage** 标签页，点击 **Create Database** -> 选择 **Blob**（访问权限保持默认 **Public**）。
3. 将新创建的 Blob Store **Connect** 到本项目（Vercel 会自动注入 `BLOB_READ_WRITE_TOKEN` 环境变量）。
4. 触发一次 **Redeploy**，即可生效！此后任何人通过网页导入新 Excel，全网所有访客刷新即可看到最新数据。

---

## 📄 数据与版权声明

本项目数据源自香港证券及期货事务监察委员会 (HKSFC) 持牌人及注册机构公众纪录册之公开信息。本工具仅供行业研究、合规分析与技术交流使用。
