# 资产监控中心 - Asset Monitor

VPS 服务器和域名管理系统，具有 iOS 风格的毛玻璃设计。

## 功能特性

### 核心功能
- ✅ VPS 服务器管理
- ✅ 域名管理
- ✅ 到期监控和提醒
- ✅ 多币种支持和费用统计
- ✅ 数据导入导出 (JSON/CSV)

### 高级功能
- 🤖 Telegram Bot 到期提醒
- 🎨 自定义主题设置
- 🌓 深色模式支持
- 📊 实时费用统计
- 💾 本地存储，数据安全

## 项目结构

```
asset-monitor/
├── index-modular.html    # 主页面（模块化版本）
├── css/
│   ├── main.css         # 主样式表
│   └── themes.css       # 深色主题
├── js/
│   ├── config.js        # 配置管理
│   ├── storage.js       # 数据存储
│   ├── telegram.js      # Telegram 通知
│   ├── settings.js      # 设置面板
│   ├── vps.js          # VPS 管理
│   ├── domain.js       # 域名管理
│   └── app.js          # 主应用逻辑
└── asset-monitor.html   # 原始单文件版本
```

## 使用方法

### 基础使用
1. 直接用浏览器打开 `index-modular.html`
2. 点击"添加 VPS"或"添加域名"开始管理资产
3. 使用搜索和过滤功能快速查找资产

### Telegram 通知设置
1. 点击导航栏的"设置"按钮
2. 在 Telegram 通知标签页中：
   - 从 [@BotFather](https://t.me/BotFather) 获取 Bot Token
   - 从 [@userinfobot](https://t.me/userinfobot) 获取 Chat ID
   - 设置提前提醒天数（默认7天）
3. 点击"测试连接"确认配置正确
4. 保存设置

### 主题定制
1. 进入设置 > 主题设置
2. 可以自定义：
   - 主题模式（浅色/深色）
   - 背景图片 URL
   - 页面标题和副标题
3. 保存并刷新页面应用更改

### 数据管理
- **导出数据**: 点击"导出"按钮，选择 CSV 或 JSON 格式
- **导入数据**: 点击"导入"按钮，选择之前导出的文件
- **清空数据**: 设置 > 高级设置 > 清空所有数据

## 技术栈

- **前端框架**: Bootstrap 5.3.2
- **图标库**: Bootstrap Icons
- **字体**: Inter, SF Pro Display
- **存储**: LocalStorage API
- **通知**: Telegram Bot API

## 设计特点

### iOS 风格毛玻璃效果
- 使用 `backdrop-filter: saturate(180%) blur(20px)` 实现
- 半透明背景和柔和阴影
- 流畅的动画过渡

### 响应式布局
- 桌面端：5列统计卡片
- 移动端：2x2 布局 + 第5个卡片单独一行
- 自适应卡片网格

## 浏览器兼容性

- Chrome/Edge 76+
- Safari 9+
- Firefox 103+

**注意**: 需要支持 `backdrop-filter` 的现代浏览器

## 数据存储

所有数据存储在浏览器的 LocalStorage 中：
- `assetMonitor_vps` - VPS 数据
- `assetMonitor_domains` - 域名数据
- `assetMonitor_config` - 配置信息

## 开发说明

### 模块说明

**config.js**
- 管理所有配置（Telegram、主题、货币汇率）
- 支持嵌套路径更新 (`telegram.botToken`)

**storage.js**
- LocalStorage CRUD 操作
- JSON/CSV 导入导出
- 数据备份和恢复

**telegram.js**
- Telegram Bot API 集成
- 消息格式化（HTML）
- 自动到期检测和通知

**settings.js**
- 设置面板 UI
- 实时预览
- Toast 通知

**vps.js / domain.js**
- 资产数据管理
- 过滤和搜索
- 费用计算

**app.js**
- 应用初始化
- UI 渲染
- 事件绑定

## License

MIT License
