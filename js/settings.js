// 设置面板模块
class SettingsPanel {
  constructor() {
    this.modal = null;
    this.currentTab = 'telegram';
  }

  // 初始化
  init() {
    this.createModal();
    this.bindEvents();
    this.loadSettings();
  }

  // 创建设置模态框
  createModal() {
    const modalHTML = `
      <div class="modal fade" id="settingsModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">⚙️ 设置</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <!-- 设置标签页 -->
              <ul class="nav nav-tabs mb-3" role="tablist">
                <li class="nav-item">
                  <a class="nav-link active" data-bs-toggle="tab" href="#telegram-settings">
                    <i class="bi bi-telegram"></i> Telegram 通知
                  </a>
                </li>
                <li class="nav-item">
                  <a class="nav-link" data-bs-toggle="tab" href="#theme-settings">
                    <i class="bi bi-palette"></i> 主题设置
                  </a>
                </li>
                <li class="nav-item">
                  <a class="nav-link" data-bs-toggle="tab" href="#advanced-settings">
                    <i class="bi bi-gear"></i> 高级设置
                  </a>
                </li>
              </ul>

              <!-- 标签页内容 -->
              <div class="tab-content">
                <!-- Telegram 设置 -->
                <div class="tab-pane fade show active" id="telegram-settings">
                  <form id="telegramForm">
                    <div class="mb-3">
                      <label class="form-label">
                        启用 Telegram 通知
                        <span class="text-muted">(开启后将自动检测到期资产)</span>
                      </label>
                      <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="telegram-enabled">
                        <label class="form-check-label" for="telegram-enabled">启用</label>
                      </div>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">Bot Token</label>
                      <input type="text" class="form-control" id="telegram-botToken"
                             placeholder="例如: 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11">
                      <small class="text-muted">
                        从 <a href="https://t.me/BotFather" target="_blank">@BotFather</a> 获取
                      </small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">Chat ID</label>
                      <input type="text" class="form-control" id="telegram-chatId"
                             placeholder="例如: 123456789">
                      <small class="text-muted">
                        向 <a href="https://t.me/userinfobot" target="_blank">@userinfobot</a> 发送消息获取
                      </small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">提前提醒天数</label>
                      <input type="number" class="form-control" id="telegram-reminderDays"
                             min="1" max="90" value="7">
                      <small class="text-muted">在资产到期前N天发送提醒</small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">通知间隔（秒）</label>
                      <input type="number" class="form-control" id="telegram-notifyInterval"
                             min="1" value="86400" placeholder="86400">
                      <small class="text-muted">
                        两次通知之间的最小间隔时间。默认86400秒（24小时）<br>
                        <strong class="text-warning">⚠️ 设置过短可能被Telegram限流</strong>
                      </small>
                    </div>

                    <div class="d-flex gap-2">
                      <button type="button" class="btn btn-outline-primary" onclick="settingsPanel.testTelegram()">
                        <i class="bi bi-send"></i> 测试连接
                      </button>
                      <button type="button" class="btn btn-outline-secondary" onclick="settingsPanel.sendTestNotification()">
                        <i class="bi bi-bell"></i> 发送测试通知
                      </button>
                    </div>
                  </form>
                </div>

                <!-- 主题设置 -->
                <div class="tab-pane fade" id="theme-settings">
                  <form id="themeForm">
                    <div class="mb-3">
                      <label class="form-label">主题模式</label>
                      <select class="form-select" id="theme-mode">
                        <option value="light">浅色模式 (默认)</option>
                        <option value="dark">深色模式</option>
                      </select>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">Logo 图片URL</label>
                      <input type="url" class="form-control" id="theme-logo"
                             placeholder="留空使用默认图标">
                      <small class="text-muted">左上角显示的Logo图片</small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">Favicon URL</label>
                      <input type="url" class="form-control" id="theme-favicon"
                             placeholder="留空使用默认图标">
                      <small class="text-muted">浏览器标签页图标</small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">背景设置</label>
                      <div class="form-check form-switch mb-2">
                        <input class="form-check-input" type="checkbox" id="theme-useBackgroundImage" checked>
                        <label class="form-check-label" for="theme-useBackgroundImage">
                          使用背景图片（关闭则使用纯色背景）
                        </label>
                      </div>
                    </div>

                    <div class="mb-3" id="background-image-section">
                      <label class="form-label">背景图片URL</label>
                      <input type="url" class="form-control" id="theme-background"
                             placeholder="img/background.png" value="img/background.png">
                      <small class="text-muted">支持 JPG, PNG, WebP 格式。默认使用 img/background.png</small>
                    </div>

                    <div class="mb-3" id="background-color-section" style="display: none;">
                      <label class="form-label">背景颜色</label>
                      <input type="color" class="form-control form-control-color" id="theme-backgroundColor" value="#f0f2f5">
                      <small class="text-muted">选择纯色背景颜色</small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">显示模式</label>
                      <select class="form-select" id="display-viewMode">
                        <option value="card">卡片视图</option>
                        <option value="list">列表视图</option>
                      </select>
                      <small class="text-muted">类似哪吒探针的切换显示方式</small>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">页面标题</label>
                      <input type="text" class="form-control" id="theme-title"
                             placeholder="资产监控中心">
                    </div>

                    <div class="mb-3">
                      <label class="form-label">页面副标题</label>
                      <input type="text" class="form-control" id="theme-subtitle"
                             placeholder="实时监控您的VPS服务器和域名资产">
                    </div>

                    <div class="mb-3">
                      <label class="form-label">主题预览</label>
                      <div class="theme-preview p-3 border rounded" id="theme-preview">
                        <h4 id="preview-title">资产监控中心</h4>
                        <p id="preview-subtitle" class="text-muted">实时监控您的VPS服务器和域名资产</p>
                      </div>
                    </div>

                    <button type="button" class="btn btn-outline-secondary" onclick="settingsPanel.resetTheme()">
                      <i class="bi bi-arrow-counterclockwise"></i> 恢复默认
                    </button>
                  </form>
                </div>

                <!-- 高级设置 -->
                <div class="tab-pane fade" id="advanced-settings">
                  <div class="mb-3">
                    <label class="form-label">数据管理</label>
                    <div class="d-flex flex-column gap-2">
                      <button class="btn btn-outline-primary" onclick="settingsPanel.exportJSON()">
                        <i class="bi bi-download"></i> 导出完整数据 (JSON)
                      </button>
                      <button class="btn btn-outline-primary" onclick="settingsPanel.importJSON()">
                        <i class="bi bi-upload"></i> 导入完整数据 (JSON)
                      </button>
                      <hr>
                      <button class="btn btn-outline-danger" onclick="settingsPanel.clearAllData()">
                        <i class="bi bi-trash"></i> 清空所有数据
                      </button>
                    </div>
                  </div>

                  <div class="mb-3">
                    <label class="form-label">自动汇率更新</label>
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="currency-autoUpdate">
                      <label class="form-check-label" for="currency-autoUpdate">
                        自动获取最新汇率
                      </label>
                    </div>
                    <small class="text-muted">每次打开页面时自动更新汇率</small>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
              <button type="button" class="btn btn-primary" onclick="settingsPanel.saveAll()">
                <i class="bi bi-check-lg"></i> 保存设置
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.modal = new bootstrap.Modal(document.getElementById('settingsModal'));
  }

  // 绑定事件
  bindEvents() {
    // 实时预览标题和副标题
    document.getElementById('theme-title').addEventListener('input', (e) => {
      document.getElementById('preview-title').textContent = e.target.value || '资产监控中心';
    });

    document.getElementById('theme-subtitle').addEventListener('input', (e) => {
      document.getElementById('preview-subtitle').textContent = e.target.value || '实时监控您的VPS服务器和域名资产';
    });

    // 主题模式切换
    document.getElementById('theme-mode').addEventListener('change', (e) => {
      this.previewTheme(e.target.value);
    });

    // 背景图片/纯色切换
    document.getElementById('theme-useBackgroundImage').addEventListener('change', (e) => {
      const imageSection = document.getElementById('background-image-section');
      const colorSection = document.getElementById('background-color-section');
      if (e.target.checked) {
        imageSection.style.display = 'block';
        colorSection.style.display = 'none';
      } else {
        imageSection.style.display = 'none';
        colorSection.style.display = 'block';
      }
    });
  }

  // 加载设置
  loadSettings() {
    const config = window.configManager.load();

    // Telegram 设置
    document.getElementById('telegram-enabled').checked = config.telegram.enabled;
    document.getElementById('telegram-botToken').value = config.telegram.botToken || '';
    document.getElementById('telegram-chatId').value = config.telegram.chatId || '';
    document.getElementById('telegram-reminderDays').value = config.telegram.reminderDays || 7;
    document.getElementById('telegram-notifyInterval').value = config.telegram.notifyInterval || 86400;

    // 主题设置
    document.getElementById('theme-mode').value = config.theme.mode || 'light';
    document.getElementById('theme-logo').value = config.theme.logo || '';
    document.getElementById('theme-favicon').value = config.theme.favicon || '';
    document.getElementById('theme-useBackgroundImage').checked = config.theme.useBackgroundImage !== false;
    document.getElementById('theme-background').value = config.theme.customBackground || 'img/background.png';
    document.getElementById('theme-backgroundColor').value = config.theme.backgroundColor || '#f0f2f5';
    document.getElementById('theme-title').value = config.theme.title || '资产监控中心';
    document.getElementById('theme-subtitle').value = config.theme.subtitle || '实时监控您的VPS服务器和域名资产';

    // 显示模式
    document.getElementById('display-viewMode').value = config.display?.viewMode || 'card';

    // 触发背景切换显示
    const imageSection = document.getElementById('background-image-section');
    const colorSection = document.getElementById('background-color-section');
    if (config.theme.useBackgroundImage !== false) {
      imageSection.style.display = 'block';
      colorSection.style.display = 'none';
    } else {
      imageSection.style.display = 'none';
      colorSection.style.display = 'block';
    }

    // 高级设置
    document.getElementById('currency-autoUpdate').checked = config.currency.autoUpdate !== false;
  }

  // 保存所有设置
  saveAll() {
    const config = {
      telegram: {
        enabled: document.getElementById('telegram-enabled').checked,
        botToken: document.getElementById('telegram-botToken').value.trim(),
        chatId: document.getElementById('telegram-chatId').value.trim(),
        reminderDays: parseInt(document.getElementById('telegram-reminderDays').value) || 7,
        notifyInterval: parseInt(document.getElementById('telegram-notifyInterval').value) || 86400
      },
      theme: {
        mode: document.getElementById('theme-mode').value,
        logo: document.getElementById('theme-logo').value.trim(),
        favicon: document.getElementById('theme-favicon').value.trim(),
        customBackground: document.getElementById('theme-background').value.trim(),
        backgroundColor: document.getElementById('theme-backgroundColor').value,
        useBackgroundImage: document.getElementById('theme-useBackgroundImage').checked,
        title: document.getElementById('theme-title').value.trim(),
        subtitle: document.getElementById('theme-subtitle').value.trim()
      },
      display: {
        viewMode: document.getElementById('display-viewMode').value
      },
      currency: {
        ...window.configManager.get('currency'),
        autoUpdate: document.getElementById('currency-autoUpdate').checked
      }
    };

    if (window.configManager.save(config)) {
      this.applySettings();
      this.modal.hide();

      // 显示成功提示
      this.showToast('设置已保存', 'success');

      // 重新加载页面以应用主题
      setTimeout(() => location.reload(), 500);
    } else {
      this.showToast('保存失败', 'error');
    }
  }

  // 应用设置到页面
  applySettings() {
    const config = window.configManager.load();

    // 应用标题
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) pageTitle.textContent = config.theme.title;

    const pageSubtitle = document.querySelector('.page-subtitle');
    if (pageSubtitle) pageSubtitle.textContent = config.theme.subtitle;

    // 应用背景
    if (config.theme.customBackground) {
      document.body.style.backgroundImage = `url('${config.theme.customBackground}')`;
    }

    // 应用主题模式
    if (config.theme.mode === 'dark') {
      document.body.classList.add('dark-theme');
    }
  }

  // 测试 Telegram 连接
  async testTelegram() {
    // 临时保存设置
    window.configManager.update('telegram.botToken', document.getElementById('telegram-botToken').value.trim());
    window.telegramBot.loadConfig();

    const result = await window.telegramBot.testConnection();

    if (result.success) {
      this.showToast(`连接成功！Bot: ${result.botInfo.username}`, 'success');
    } else {
      this.showToast(`连接失败: ${result.error}`, 'error');
    }
  }

  // 发送测试通知
  async sendTestNotification() {
    // 临时保存设置
    const config = {
      enabled: true,
      botToken: document.getElementById('telegram-botToken').value.trim(),
      chatId: document.getElementById('telegram-chatId').value.trim(),
      reminderDays: 7
    };

    window.configManager.save({ telegram: config });
    window.telegramBot.loadConfig();

    const result = await window.telegramBot.sendTestMessage();

    if (result.success) {
      this.showToast('测试消息已发送！', 'success');
    } else {
      this.showToast(`发送失败: ${result.error}`, 'error');
    }
  }

  // 预览主题
  previewTheme(mode) {
    const preview = document.getElementById('theme-preview');
    if (mode === 'dark') {
      preview.style.background = '#1a1a1a';
      preview.style.color = '#fff';
    } else {
      preview.style.background = '#fff';
      preview.style.color = '#000';
    }
  }

  // 重置主题
  resetTheme() {
    document.getElementById('theme-mode').value = 'light';
    document.getElementById('theme-background').value = '';
    document.getElementById('theme-title').value = '资产监控中心';
    document.getElementById('theme-subtitle').value = '实时监控您的VPS服务器和域名资产 掌握到期时间和费用支出';

    this.showToast('主题已重置', 'success');
  }

  // 导出 JSON
  exportJSON() {
    const data = window.storageManager.exportJSON();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `asset-monitor-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();

    this.showToast('数据已导出', 'success');
  }

  // 导入 JSON
  importJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const data = JSON.parse(evt.target.result);
          if (confirm('导入数据将覆盖当前所有数据，确定继续吗？')) {
            window.storageManager.importJSON(data);
            this.showToast('导入成功！页面即将刷新...', 'success');
            setTimeout(() => location.reload(), 1500);
          }
        } catch (error) {
          this.showToast('导入失败: 文件格式错误', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  // 清空所有数据
  clearAllData() {
    if (confirm('⚠️ 警告：此操作将清空所有数据，包括VPS、域名和设置，且不可恢复！\n\n确定要继续吗？')) {
      if (confirm('再次确认：真的要删除所有数据吗？')) {
        window.storageManager.clearAll();
        this.showToast('数据已清空，页面即将刷新...', 'success');
        setTimeout(() => location.reload(), 1500);
      }
    }
  }

  // 显示提示消息
  showToast(message, type = 'info') {
    // 创建 toast 元素
    const toastHTML = `
      <div class="toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'primary'} border-0" role="alert">
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;

    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
      toastContainer.style.zIndex = '9999';
      document.body.appendChild(toastContainer);
    }

    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement);
    toast.show();

    toastElement.addEventListener('hidden.bs.toast', () => {
      toastElement.remove();
    });
  }

  // 显示设置面板
  show() {
    this.loadSettings();
    this.modal.show();
  }
}

// 初始化设置面板
document.addEventListener('DOMContentLoaded', () => {
  window.settingsPanel = new SettingsPanel();
  window.settingsPanel.init();
});
