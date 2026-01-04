// 域名管理模块
class DomainManager {
  constructor() {
    this.domainList = [];
    this.currentFilter = {
      search: '',
      status: 'all',
      registrar: 'all'
    };
  }

  // 加载域名数据
  load() {
    this.domainList = window.storageManager.loadDomains();
    return this.domainList;
  }

  // 保存域名数据
  save() {
    return window.storageManager.saveDomains(this.domainList);
  }

  // 添加域名
  add(domain) {
    this.domainList.push(domain);
    return this.save();
  }

  // 更新域名
  update(index, domain) {
    if (index >= 0 && index < this.domainList.length) {
      this.domainList[index] = domain;
      return this.save();
    }
    return false;
  }

  // 删除域名
  delete(index) {
    if (index >= 0 && index < this.domainList.length) {
      this.domainList.splice(index, 1);
      return this.save();
    }
    return false;
  }

  // 获取单个域名
  get(index) {
    return this.domainList[index];
  }

  // 获取所有域名
  getAll() {
    return this.domainList;
  }

  // 过滤域名
  filter(search, status, registrar) {
    return this.domainList.filter(d => {
      // 搜索过滤
      const matchSearch = !search ||
        (d.domain || '').toLowerCase().includes(search.toLowerCase()) ||
        (d.registrar || '').toLowerCase().includes(search.toLowerCase());

      // 状态过滤
      const days = this.calculateDaysRemaining(d.expireDate);
      let matchStatus = true;
      if (status === 'active') matchStatus = days > 30;
      else if (status === 'expiring') matchStatus = days > 0 && days <= 30;
      else if (status === 'expired') matchStatus = days <= 0;

      // 注册商过滤
      const matchRegistrar = registrar === 'all' || d.registrar === registrar;

      return matchSearch && matchStatus && matchRegistrar;
    });
  }

  // 获取所有注册商
  getRegistrars() {
    return [...new Set(this.domainList.map(d => d.registrar).filter(r => r))];
  }

  // 计算剩余天数
  calculateDaysRemaining(dateStr) {
    const today = new Date();
    const expireDate = new Date(dateStr + 'T23:59:59');
    return Math.ceil((expireDate - today) / (1000 * 60 * 60 * 24));
  }

  // 获取状态
  getStatus(days) {
    const config = window.configManager.load();
    const reminderDays = config.telegram?.reminderDays || 7;

    if (days <= 0) return { text: '已过期', class: 'badge-danger', icon: 'x-circle', dot: 'expired' };
    if (days <= reminderDays) return { text: '即将到期', class: 'badge-warning', icon: 'exclamation-triangle', dot: 'expiring' };
    return { text: '正常', class: 'badge-success', icon: 'check-circle', dot: 'normal' };
  }

  // 计算总费用（年度）
  calculateTotalCost() {
    let yearlyTotal = 0;
    this.domainList.forEach(d => {
      yearlyTotal += Number(d.yearlyCost) || 0;
    });

    return {
      yearly: yearlyTotal,
      monthly: yearlyTotal / 12
    };
  }

  // 获取即将到期的域名
  getExpiring(days = 7) {
    return this.domainList.filter(d => {
      const remaining = this.calculateDaysRemaining(d.expireDate);
      return remaining > 0 && remaining <= days;
    });
  }

  // 获取自动续费域名数量
  getAutoRenewCount() {
    return this.domainList.filter(d => d.autoRenew === 'yes').length;
  }
}

// 导出单例
window.domainManager = new DomainManager();
