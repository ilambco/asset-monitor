// 主应用模块
class App {
  constructor() {
    this.currentVPSPage = 1;
    this.currentDomainPage = 1;
    this.vpsPerPage = 12;
    this.domainPerPage = 12;
    this.editingVPSIndex = -1;
    this.editingDomainIndex = -1;
  }

  // 初始化应用
  init() {
    // 加载数据
    window.vpsManager.load();
    window.domainManager.load();

    // 应用主题设置
    this.applyTheme();

    // 渲染统计数据
    this.renderStats();

    // 渲染VPS和域名列表
    this.renderVPSCards();
    this.renderDomainCards();

    // 绑定事件
    this.bindEvents();

    // 检查Telegram通知
    this.checkTelegramNotifications();

    // 更新服务商/注册商筛选器
    this.updateProviderFilters();
    this.updateRegistrarFilters();
  }

  // 应用主题
  applyTheme() {
    const config = window.configManager.load();

    // 应用Logo
    const navbarBrand = document.querySelector('.navbar-brand');
    if (navbarBrand && config.theme.logo) {
      navbarBrand.innerHTML = `<img src="${config.theme.logo}" alt="Logo" style="height: 32px; margin-right: 8px;"> <span id="app-title">${config.theme.title || '资产监控中心'}</span>`;
    } else if (navbarBrand) {
      const appTitle = document.getElementById('app-title');
      if (appTitle) appTitle.textContent = config.theme.title || '资产监控中心';
    }

    // 应用Favicon
    if (config.theme.favicon) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = config.theme.favicon;
    }

    const pageTitle = document.getElementById('page-title');
    if (pageTitle) pageTitle.textContent = config.theme.title || '资产总览';

    const pageSubtitle = document.getElementById('page-subtitle');
    if (pageSubtitle) pageSubtitle.textContent = config.theme.subtitle || '实时监控您的VPS服务器和域名资产 掌握到期时间和费用支出';

    // 应用背景
    if (config.theme.useBackgroundImage !== false && config.theme.customBackground) {
      document.body.style.backgroundImage = `url('${config.theme.customBackground}')`;
      document.body.style.backgroundColor = '';
    } else if (config.theme.useBackgroundImage === false) {
      document.body.style.backgroundImage = 'none';
      document.body.style.backgroundColor = config.theme.backgroundColor || '#f0f2f5';
    }

    // 应用主题模式
    if (config.theme.mode === 'dark') {
      document.body.classList.add('dark-theme');
    }

    // 应用显示模式
    const viewMode = config.display?.viewMode || 'card';
    document.body.setAttribute('data-view-mode', viewMode);
  }

  // 渲染统计数据
  renderStats() {
    const vpsList = window.vpsManager.getAll();
    const domainList = window.domainManager.getAll();

    // VPS 总数
    document.getElementById('totalVPS').textContent = vpsList.length;

    // 域名总数
    document.getElementById('totalDomains').textContent = domainList.length;

    // VPS 费用
    const vpsCost = window.vpsManager.calculateTotalCost();
    document.getElementById('vpsMonthly').textContent = `¥${vpsCost.yearly.toFixed(2)}`;
    document.getElementById('vpsAverage').textContent = `月均 ¥${vpsCost.monthly.toFixed(2)}`;

    // 域名费用
    const domainCost = window.domainManager.calculateTotalCost();
    document.getElementById('domainMonthly').textContent = `¥${domainCost.yearly.toFixed(2)}`;
    document.getElementById('domainAverage').textContent = `月均 ¥${domainCost.monthly.toFixed(2)}`;

    // 7天内到期
    const vpsExpiring = window.vpsManager.getExpiring(7);
    const domainExpiring = window.domainManager.getExpiring(7);
    const totalExpiring = vpsExpiring.length + domainExpiring.length;
    document.getElementById('expiringSoon').textContent = totalExpiring;
    document.getElementById('expiringDetail').textContent = totalExpiring > 0 ? '需要续费' : '暂无';
  }

  // 渲染VPS卡片
  renderVPSCards() {
    const search = document.getElementById('vpsSearch')?.value || '';
    const status = document.getElementById('vpsStatusFilter')?.value || 'all';
    const provider = document.getElementById('vpsProviderFilter')?.value || 'all';

    const filteredVPS = window.vpsManager.filter(search, status, provider);
    const grid = document.getElementById('vpsCardsGrid');

    if (filteredVPS.length === 0) {
      grid.innerHTML = '<div class="empty-state"><p>暂无VPS数据</p></div>';
      return;
    }

    grid.innerHTML = filteredVPS.map((vps, index) => {
      const days = window.vpsManager.calculateDaysRemaining(vps.expireDate);
      const statusInfo = window.vpsManager.getStatus(days);

      const statusIcon = statusInfo.dot === 'normal' ? 'bi-check-circle-fill' :
                         statusInfo.dot === 'expiring' ? 'bi-exclamation-triangle-fill' :
                         'bi-x-circle-fill';

      return `
        <div class="asset-card">
          <div class="asset-card-header">
            <div class="asset-header-left">
              <div class="status-dot ${statusInfo.dot}"></div>
              <h3 class="asset-name">${vps.name || '未命名'}</h3>
            </div>
            <span class="badge ${statusInfo.class}">
              <i class="bi ${statusIcon}"></i> ${statusInfo.text}
            </span>
          </div>
          <div class="asset-info">
            <div class="info-item">
              <i class="bi bi-building"></i>
              <span>${vps.provider || '-'}</span>
            </div>
            <div class="info-item">
              <i class="bi bi-geo-alt"></i>
              <span>${vps.region || '-'}</span>
            </div>
            <div class="date-row">
              <div class="info-item">
                <i class="bi bi-calendar-plus"></i>
                <span>${vps.purchaseDate || '-'}</span>
              </div>
              <div class="info-item">
                <i class="bi bi-calendar-event"></i>
                <span>${vps.expireDate || '-'}</span>
              </div>
            </div>
            <div class="info-item">
              <i class="bi bi-clock"></i>
              <span class="${days <= 0 ? 'text-danger' : days <= 30 ? 'text-warning' : ''}">${days} 天</span>
            </div>
            <div class="info-item">
              <i class="bi bi-cash"></i>
              <span>${this.formatVPSCost(vps)}</span>
            </div>
          </div>
          ${vps.notes ? `<div class="asset-notes">${vps.notes}</div>` : ''}
          <div class="asset-actions">
            ${vps.providerUrl ? `<a href="${vps.providerUrl}" target="_blank" class="btn btn-sm btn-outline-primary"><i class="bi bi-box-arrow-up-right"></i> <span class="btn-text">访问</span></a>` : ''}
            <button class="btn btn-sm btn-outline-secondary" onclick="app.editVPS(${window.vpsManager.getAll().indexOf(vps)})">
              <i class="bi bi-pencil"></i> <span class="btn-text">编辑</span>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="app.deleteVPS(${window.vpsManager.getAll().indexOf(vps)})">
              <i class="bi bi-trash"></i> <span class="btn-text">删除</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // 渲染域名卡片
  renderDomainCards() {
    const search = document.getElementById('domainSearch')?.value || '';
    const status = document.getElementById('domainStatusFilter')?.value || 'all';
    const registrar = document.getElementById('domainRegistrarFilter')?.value || 'all';

    const filteredDomains = window.domainManager.filter(search, status, registrar);
    const grid = document.getElementById('domainCardsGrid');

    if (filteredDomains.length === 0) {
      grid.innerHTML = '<div class="empty-state"><p>暂无域名数据</p></div>';
      return;
    }

    grid.innerHTML = filteredDomains.map((domain, index) => {
      const days = window.domainManager.calculateDaysRemaining(domain.expireDate);
      const statusInfo = window.domainManager.getStatus(days);

      const statusIcon = statusInfo.dot === 'normal' ? 'bi-check-circle-fill' :
                         statusInfo.dot === 'expiring' ? 'bi-exclamation-triangle-fill' :
                         'bi-x-circle-fill';

      return `
        <div class="asset-card">
          <div class="asset-card-header">
            <div class="asset-header-left">
              <div class="status-dot ${statusInfo.dot}"></div>
              <h3 class="asset-name">${domain.domain || '未命名'}</h3>
            </div>
            <span class="badge ${statusInfo.class}">
              <i class="bi ${statusIcon}"></i> ${statusInfo.text}
            </span>
          </div>
          <div class="asset-info">
            <div class="info-item">
              <i class="bi bi-building"></i>
              <span>${domain.registrar || '-'}</span>
            </div>
            <div class="date-row">
              <div class="info-item">
                <i class="bi bi-calendar-plus"></i>
                <span>${domain.registerDate || '-'}</span>
              </div>
              <div class="info-item">
                <i class="bi bi-calendar-event"></i>
                <span>${domain.expireDate || '-'}</span>
              </div>
            </div>
            <div class="info-item">
              <i class="bi bi-clock"></i>
              <span class="${days <= 0 ? 'text-danger' : days <= 30 ? 'text-warning' : ''}">${days} 天</span>
            </div>
            <div class="info-item">
              <i class="bi bi-cash"></i>
              <span>¥${domain.yearlyCost || 0}/年</span>
            </div>
            ${domain.autoRenew === 'yes' ? '<div class="info-item"><i class="bi bi-arrow-repeat"></i><span>自动续费</span></div>' : ''}
          </div>
          ${domain.notes ? `<div class="asset-notes">${domain.notes}</div>` : ''}
          <div class="asset-actions">
            <button class="btn btn-sm btn-outline-secondary" onclick="app.editDomain(${window.domainManager.getAll().indexOf(domain)})">
              <i class="bi bi-pencil"></i> <span class="btn-text">编辑</span>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="app.deleteDomain(${window.domainManager.getAll().indexOf(domain)})">
              <i class="bi bi-trash"></i> <span class="btn-text">删除</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // 格式化VPS费用
  formatVPSCost(vps) {
    const symbols = {
      'CNY': '¥', 'USD': '$', 'EUR': '€',
      'GBP': '£', 'JPY': '¥', 'HKD': 'HK$'
    };
    const symbol = symbols[vps.currency] || vps.currency;
    const cycleText = {
      'monthly': '月',
      'quarterly': '季',
      'yearly': '年'
    }[vps.billingCycle] || vps.billingCycle;

    return `${symbol}${vps.cost || 0}/${cycleText}`;
  }

  // 绑定事件
  bindEvents() {
    // VPS 搜索和过滤
    const vpsSearch = document.getElementById('vpsSearch');
    const vpsStatusFilter = document.getElementById('vpsStatusFilter');
    const vpsProviderFilter = document.getElementById('vpsProviderFilter');

    if (vpsSearch) vpsSearch.addEventListener('input', () => this.renderVPSCards());
    if (vpsStatusFilter) vpsStatusFilter.addEventListener('change', () => this.renderVPSCards());
    if (vpsProviderFilter) vpsProviderFilter.addEventListener('change', () => this.renderVPSCards());

    // 域名搜索和过滤
    const domainSearch = document.getElementById('domainSearch');
    const domainStatusFilter = document.getElementById('domainStatusFilter');
    const domainRegistrarFilter = document.getElementById('domainRegistrarFilter');

    if (domainSearch) domainSearch.addEventListener('input', () => this.renderDomainCards());
    if (domainStatusFilter) domainStatusFilter.addEventListener('change', () => this.renderDomainCards());
    if (domainRegistrarFilter) domainRegistrarFilter.addEventListener('change', () => this.renderDomainCards());
  }

  // 更新服务商筛选器
  updateProviderFilters() {
    const providers = window.vpsManager.getProviders();
    const select = document.getElementById('vpsProviderFilter');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '<option value="all">全部服务商</option>';
    providers.forEach(p => {
      select.innerHTML += `<option value="${p}">${p}</option>`;
    });
    select.value = currentValue;
  }

  // 更新注册商筛选器
  updateRegistrarFilters() {
    const registrars = window.domainManager.getRegistrars();
    const select = document.getElementById('domainRegistrarFilter');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '<option value="all">全部注册商</option>';
    registrars.forEach(r => {
      select.innerHTML += `<option value="${r}">${r}</option>`;
    });
    select.value = currentValue;
  }

  // 打开VPS模态框
  openVPSModal() {
    this.editingVPSIndex = -1;
    document.getElementById('vpsModalLabel').textContent = '添加 VPS';
    document.getElementById('vpsForm').reset();
  }

  // 编辑VPS
  editVPS(index) {
    this.editingVPSIndex = index;
    const vps = window.vpsManager.get(index);
    if (!vps) return;

    document.getElementById('vpsModalLabel').textContent = '编辑 VPS';
    document.getElementById('vpsName').value = vps.name || '';
    document.getElementById('vpsProvider').value = vps.provider || '';
    document.getElementById('vpsProviderUrl').value = vps.providerUrl || '';
    document.getElementById('vpsRegion').value = vps.region || '';
    document.getElementById('vpsPurchaseDate').value = vps.purchaseDate || '';
    document.getElementById('vpsExpireDate').value = vps.expireDate || '';
    document.getElementById('vpsCost').value = vps.cost || '';
    document.getElementById('vpsCurrency').value = vps.currency || 'CNY';
    document.getElementById('vpsBillingCycle').value = vps.billingCycle || 'monthly';
    document.getElementById('vpsNotes').value = vps.notes || '';

    const modal = new bootstrap.Modal(document.getElementById('vpsModal'));
    modal.show();
  }

  // 保存VPS
  saveVPS() {
    const vps = {
      name: document.getElementById('vpsName').value.trim(),
      provider: document.getElementById('vpsProvider').value.trim(),
      providerUrl: document.getElementById('vpsProviderUrl').value.trim(),
      region: document.getElementById('vpsRegion').value.trim(),
      purchaseDate: document.getElementById('vpsPurchaseDate').value,
      expireDate: document.getElementById('vpsExpireDate').value,
      cost: Number(document.getElementById('vpsCost').value) || 0,
      currency: document.getElementById('vpsCurrency').value,
      billingCycle: document.getElementById('vpsBillingCycle').value,
      notes: document.getElementById('vpsNotes').value.trim()
    };

    if (!vps.name || !vps.expireDate) {
      alert('请填写名称和到期日期');
      return;
    }

    if (this.editingVPSIndex >= 0) {
      window.vpsManager.update(this.editingVPSIndex, vps);
    } else {
      window.vpsManager.add(vps);
    }

    this.renderStats();
    this.renderVPSCards();
    this.updateProviderFilters();

    const modal = bootstrap.Modal.getInstance(document.getElementById('vpsModal'));
    modal.hide();
  }

  // 删除VPS
  deleteVPS(index) {
    const vps = window.vpsManager.get(index);
    if (!vps) return;

    if (confirm(`确定要删除 VPS "${vps.name}" 吗？`)) {
      window.vpsManager.delete(index);
      this.renderStats();
      this.renderVPSCards();
      this.updateProviderFilters();
    }
  }

  // 打开域名模态框
  openDomainModal() {
    this.editingDomainIndex = -1;
    document.getElementById('domainModalLabel').textContent = '添加域名';
    document.getElementById('domainForm').reset();
  }

  // 编辑域名
  editDomain(index) {
    this.editingDomainIndex = index;
    const domain = window.domainManager.get(index);
    if (!domain) return;

    document.getElementById('domainModalLabel').textContent = '编辑域名';
    document.getElementById('domainName').value = domain.domain || '';
    document.getElementById('domainRegistrar').value = domain.registrar || '';
    document.getElementById('domainRegisterDate').value = domain.registerDate || '';
    document.getElementById('domainExpireDate').value = domain.expireDate || '';
    document.getElementById('domainYearlyCost').value = domain.yearlyCost || '';
    document.getElementById('domainAutoRenew').value = domain.autoRenew || 'no';
    document.getElementById('domainNotes').value = domain.notes || '';

    const modal = new bootstrap.Modal(document.getElementById('domainModal'));
    modal.show();
  }

  // 保存域名
  saveDomain() {
    const domain = {
      domain: document.getElementById('domainName').value.trim(),
      registrar: document.getElementById('domainRegistrar').value.trim(),
      registerDate: document.getElementById('domainRegisterDate').value,
      expireDate: document.getElementById('domainExpireDate').value,
      yearlyCost: Number(document.getElementById('domainYearlyCost').value) || 0,
      autoRenew: document.getElementById('domainAutoRenew').value,
      notes: document.getElementById('domainNotes').value.trim()
    };

    if (!domain.domain || !domain.expireDate) {
      alert('请填写域名和到期日期');
      return;
    }

    if (this.editingDomainIndex >= 0) {
      window.domainManager.update(this.editingDomainIndex, domain);
    } else {
      window.domainManager.add(domain);
    }

    this.renderStats();
    this.renderDomainCards();
    this.updateRegistrarFilters();

    const modal = bootstrap.Modal.getInstance(document.getElementById('domainModal'));
    modal.hide();
  }

  // 删除域名
  deleteDomain(index) {
    const domain = window.domainManager.get(index);
    if (!domain) return;

    if (confirm(`确定要删除域名 "${domain.domain}" 吗？`)) {
      window.domainManager.delete(index);
      this.renderStats();
      this.renderDomainCards();
      this.updateRegistrarFilters();
    }
  }

  // 导出数据
  exportData() {
    const csvContent = window.storageManager.exportCSV();
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `asset-monitor-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }

  // 导入数据
  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        const result = window.storageManager.importCSV(evt.target.result);
        if (result && confirm('导入数据将添加到现有数据中，确定继续吗？')) {
          if (result.vpsData.length > 0) {
            result.vpsData.forEach(vps => window.vpsManager.add(vps));
          }
          if (result.domainData.length > 0) {
            result.domainData.forEach(domain => window.domainManager.add(domain));
          }
          alert('导入成功！');
          location.reload();
        }
      };
      reader.readAsText(file, 'UTF-8');
    };
    input.click();
  }

  // 检查Telegram通知
  async checkTelegramNotifications() {
    if (window.telegramBot.isConfigured()) {
      await window.telegramBot.checkAndNotify();

      // 设置定时检查
      const config = window.configManager.load();
      const checkInterval = (config.telegram?.notifyInterval || 86400) * 1000; // 转换为毫秒

      // 清除之前的定时器（如果存在）
      if (this.notifyTimer) {
        clearInterval(this.notifyTimer);
      }

      // 设置新的定时器
      this.notifyTimer = setInterval(async () => {
        await window.telegramBot.checkAndNotify();
      }, checkInterval);

      console.log(`Telegram 通知定时器已启动，间隔 ${checkInterval / 1000} 秒`);
    }
  }
}

// 初始化应用
const app = new App();

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});

// 导出全局实例
window.app = app;
