# 更新日志 - 2025-01-04

## ✨ 新功能

### 1. Telegram 通知间隔自定义
- ✅ 新增"通知间隔（秒）"设置
- ✅ 默认24小时（86400秒）
- ✅ 最小1秒，可设置任意间隔
- ✅ 未续费资产可持续通知
- ⚠️ 警告：设置过短可能被Telegram限流

**位置**: 设置 → Telegram 通知 → 通知间隔（秒）

### 2. Logo 和 Favicon 自定义
- ✅ 支持自定义Logo URL
- ✅ 支持自定义Favicon URL
- ✅ Logo显示在导航栏左上角（高度32px）
- ✅ Favicon显示在浏览器标签页

**位置**: 设置 → 主题设置 → Logo图片URL / Favicon URL

### 3. 背景设置优化
- ✅ 支持背景图片 / 纯色背景切换
- ✅ 默认使用 `img/background.png`
- ✅ 背景图片输入框默认值为 `img/background.png`
- ✅ 纯色背景支持颜色选择器
- ✅ 切换时自动显示/隐藏对应设置

**位置**: 设置 → 主题设置 → 背景设置

### 4. 视图模式切换
- ✅ 新增卡片视图（默认）
- ✅ 新增列表视图（类似哪吒探针）
- ✅ 列表视图信息更详细，适合桌面端
- ✅ 响应式设计，移动端自动优化布局

**位置**: 设置 → 主题设置 → 显示模式

### 5. 备注支持HTML标签
- ✅ 备注字段支持HTML渲染
- ✅ 预设6种颜色标签样式
- ✅ 可添加带颜色的分类标签
- ✅ 类似哪吒探针的标签显示效果

**可用标签**:
```html
<span class="tag blue">蓝色</span>
<span class="tag green">绿色</span>
<span class="tag red">红色</span>
<span class="tag yellow">黄色</span>
<span class="tag purple">紫色</span>
<span class="tag gray">灰色</span>
```

## 🔧 配置更新

### 新增配置项

**config.js** 默认配置：
```javascript
{
  telegram: {
    notifyInterval: 86400  // 通知间隔（秒）
  },
  theme: {
    logo: '',                    // Logo URL
    favicon: '',                 // Favicon URL
    backgroundColor: '#f0f2f5',  // 纯色背景
    useBackgroundImage: true     // 是否使用背景图片
  },
  display: {
    viewMode: 'card'  // 'card' 或 'list'
  }
}
```

### 兼容性说明

- 旧版本配置会自动合并默认值
- 不影响现有数据
- 升级后建议重新保存一次设置

## 🎨 样式更新

### 新增CSS类

**列表视图样式**:
```css
body[data-view-mode="list"] .assets-grid { ... }
body[data-view-mode="list"] .asset-card { ... }
```

**标签样式**:
```css
.asset-notes .tag { ... }
.asset-notes .tag.blue { ... }
.asset-notes .tag.green { ... }
/* ... */
```

### 响应式优化

- 列表视图在1200px以下自动切换为卡片布局
- 移动端优化显示
- 标签在小屏幕上自动换行

## 📝 使用示例

### 1. 设置持续通知

```
场景：服务器3天后到期，希望每小时提醒一次

设置：
- 提前提醒天数：3
- 通知间隔：3600（秒）= 1小时

结果：从3天前开始，每小时收到一次Telegram通知
```

### 2. 添加彩色标签

```html
备注内容示例：

生产环境 <span class="tag blue">HTTPS</span> <span class="tag green">已备案</span>

测试服务器 <span class="tag yellow">测试</span> <span class="tag gray">低配</span>

个人博客 <span class="tag purple">WordPress</span> <span class="tag green">运行中</span>
```

### 3. 自定义Logo和背景

```
Logo设置：
https://your-cdn.com/logo.png

背景设置：
方案一：使用本地图片
img/background.png

方案二：使用网络图片
https://your-cdn.com/background.jpg

方案三：使用纯色
关闭"使用背景图片"，选择颜色 #f0f2f5
```

## 📂 文件变更

### 新增文件
- `USAGE.md` - 使用说明文档
- `CHANGELOG.md` - 本文件
- `img/` - 图片目录（需要自行添加背景图）

### 修改文件
- `js/config.js` - 新增配置项
- `js/telegram.js` - 支持自定义通知间隔
- `js/settings.js` - 新增设置选项和UI
- `js/app.js` - 支持Logo、Favicon、背景、视图模式
- `css/main.css` - 新增列表视图和标签样式
- `css/themes.css` - 深色主题适配

## 🚀 升级步骤

### 从旧版本升级

1. **备份数据**
   ```
   设置 → 高级设置 → 导出完整数据（JSON）
   ```

2. **替换文件**
   - 保留 `img/` 目录中的图片
   - 替换所有 `js/` 和 `css/` 文件
   - 替换 `index-modular.html`

3. **恢复数据**（可选）
   ```
   设置 → 高级设置 → 导入完整数据（JSON）
   ```

4. **配置新功能**
   - 进入设置页面
   - 配置Logo、Favicon
   - 选择背景模式
   - 选择显示模式
   - 保存设置

## ⚠️ 注意事项

### Telegram 通知间隔

- **建议最小值**: 300秒（5分钟）
- **默认值**: 86400秒（24小时）
- **警告**: 设置1-60秒可能导致：
  - Bot被Telegram限流
  - 手机通知过多
  - 影响使用体验

### 备注HTML标签

- **支持标签**: 仅支持 `<span>` 标签
- **不支持**: `<script>`, `<iframe>` 等危险标签
- **示例错误**:
  ```html
  <div class="tag blue">错误</div>  ❌
  <span class="tag">没颜色</span>  ❌
  <span class="tag blue">正确</span> ✅
  ```

### 背景图片

- **格式**: JPG, PNG, WebP
- **大小**: 建议不超过2MB
- **位置**: 放在 `img/` 目录或使用CDN
- **路径**: 相对路径从HTML文件开始

## 🐛 已知问题

1. ~~Telegram通知间隔固定24小时~~ ✅ 已修复
2. ~~无法自定义Logo和Favicon~~ ✅ 已修复
3. ~~只有卡片视图模式~~ ✅ 已修复
4. ~~备注不支持HTML标签~~ ✅ 已修复
5. ~~背景只能用图片~~ ✅ 已修复

## 📋 下个版本计划

- [ ] 支持批量操作（批量编辑、批量删除）
- [ ] 增加更多通知渠道（邮件、钉钉、企业微信）
- [ ] 支持自定义字段
- [ ] 数据图表统计
- [ ] 到期日历视图
- [ ] 多语言支持

## 💬 反馈与建议

如有问题或建议，请通过以下方式反馈：
- GitHub Issues
- Telegram联系
- Email反馈

---

**版本**: v2.0.0
**日期**: 2025-01-04
**作者**: Claude Code
**许可**: MIT License
