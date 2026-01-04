// VPS 管理模块
class VPSManager {
  constructor() {
    this.vpsList = [];
    this.currentFilter = {
      search: '',
      status: 'all',
      provider: 'all'
    };
  }

  // 加载 VPS 数据
  load() {
    this.vpsList = window.storageManager.loadVPS();
    return this.vpsList;
  }

  // 保存 VPS 数据
  save() {
    return window.storageManager.saveVPS(this.vpsList);
  }

  // 添加 VPS
  add(vps) {
    this.vpsList.push(vps);
    return this.save();
  }

  // 更新 VPS
  update(index, vps) {
    if (index >= 0 && index < this.vpsList.length) {
      this.vpsList[index] = vps;
      return this.save();
    }
    return false;
  }

  // 删除 VPS
  delete(index) {
    if (index >= 0 && index < this.vpsList.length) {
      this.vpsList.splice(index, 1);
      return this.save();
    }
    return false;
  }

  // 获取单个 VPS
  get(index) {
    return this.vpsList[index];
  }

  // 获取所有 VPS
  getAll() {
    return this.vpsList;
  }

  // 过滤 VPS
  filter(search, status, provider) {
    return this.vpsList.filter(v => {
      // 搜索过滤
      const matchSearch = !search ||
        (v.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (v.provider || '').toLowerCase().includes(search.toLowerCase());

      // 状态过滤
      const days = this.calculateDaysRemaining(v.expireDate);
      let matchStatus = true;
      if (status === 'active') matchStatus = days > 30;
      else if (status === 'expiring') matchStatus = days > 0 && days <= 30;
      else if (status === 'expired') matchStatus = days <= 0;

      // 服务商过滤
      const matchProvider = provider === 'all' || v.provider === provider;

      return matchSearch && matchStatus && matchProvider;
    });
  }

  // 获取所有服务商
  getProviders() {
    return [...new Set(this.vpsList.map(v => v.provider).filter(p => p))];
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

  // 计算总费用
  calculateTotalCost() {
    const config = window.configManager.load();
    const exchangeRates = config.currency.rates;

    let yearlyTotal = 0;
    this.vpsList.forEach(v => {
      const cost = Number(v.cost) || 0;
      const rate = exchangeRates[v.currency] || 1;
      const cnyAmount = cost * rate;

      // 根据计费周期转换为年度费用
      if (v.billingCycle === 'monthly') {
        yearlyTotal += cnyAmount * 12;
      } else if (v.billingCycle === 'quarterly') {
        yearlyTotal += cnyAmount * 4;
      } else if (v.billingCycle === 'yearly') {
        yearlyTotal += cnyAmount;
      }
    });

    return {
      yearly: yearlyTotal,
      monthly: yearlyTotal / 12
    };
  }

  // 获取即将到期的 VPS
  getExpiring(days = 7) {
    return this.vpsList.filter(v => {
      const remaining = this.calculateDaysRemaining(v.expireDate);
      return remaining > 0 && remaining <= days;
    });
  }
}

// 导出单例
window.vpsManager = new VPSManager();
