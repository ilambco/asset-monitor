// 数据存储模块
class StorageManager {
  constructor() {
    this.VPS_KEY = 'assetMonitor_vps';
    this.DOMAIN_KEY = 'assetMonitor_domains';
  }

  // 加载数据
  load(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('加载数据失败:', error);
      return [];
    }
  }

  // 保存数据
  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('保存数据失败:', error);
      return false;
    }
  }

  // 加载VPS列表
  loadVPS() {
    return this.load(this.VPS_KEY);
  }

  // 保存VPS列表
  saveVPS(vpsList) {
    return this.save(this.VPS_KEY, vpsList);
  }

  // 加载域名列表
  loadDomains() {
    return this.load(this.DOMAIN_KEY);
  }

  // 保存域名列表
  saveDomains(domainList) {
    return this.save(this.DOMAIN_KEY, domainList);
  }

  // 导出所有数据为JSON
  exportJSON() {
    return {
      vps: this.loadVPS(),
      domains: this.loadDomains(),
      config: window.configManager.load(),
      exportDate: new Date().toISOString()
    };
  }

  // 导入JSON数据
  importJSON(data) {
    try {
      if (data.vps) this.saveVPS(data.vps);
      if (data.domains) this.saveDomains(data.domains);
      if (data.config) window.configManager.save(data.config);
      return true;
    } catch (error) {
      console.error('导入数据失败:', error);
      return false;
    }
  }

  // 导出CSV
  exportCSV() {
    const vpsList = this.loadVPS();
    const domainList = this.loadDomains();
    let csvContent = '';

    // VPS数据
    csvContent += '=====VPS服务器=====\n';
    csvContent += '名称,服务商,服务商链接,地区,购买日期,到期日期,费用,货币,计费周期,备注\n';
    vpsList.forEach(v => {
      const row = [
        v.name || '',
        v.provider || '',
        v.providerUrl || '',
        v.region || '',
        v.purchaseDate || '',
        v.expireDate || '',
        v.cost || 0,
        v.currency || 'CNY',
        v.billingCycle || 'monthly',
        (v.notes || '').replace(/,/g, '，').replace(/\n/g, ' ')
      ];
      csvContent += row.join(',') + '\n';
    });

    csvContent += '\n=====域名=====\n';
    csvContent += '域名,注册商,注册日期,到期日期,年费用,自动续费,备注\n';
    domainList.forEach(d => {
      const row = [
        d.domain || '',
        d.registrar || '',
        d.registerDate || '',
        d.expireDate || '',
        d.yearlyCost || 0,
        d.autoRenew || 'no',
        (d.notes || '').replace(/,/g, '，').replace(/\n/g, ' ')
      ];
      csvContent += row.join(',') + '\n';
    });

    return csvContent;
  }

  // 导入CSV
  importCSV(text) {
    try {
      // 移除BOM标记
      if (text.charCodeAt(0) === 0xFEFF) {
        text = text.substring(1);
      }

      const lines = text.split('\n').map(l => l.trim()).filter(l => l);
      let vpsData = [];
      let domainData = [];
      let currentSection = '';

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (line.includes('=====VPS服务器=====') || line.includes('VPS服务器')) {
          currentSection = 'vps';
          i++; // 跳过表头
          continue;
        } else if (line.includes('=====域名=====') || line.includes('域名')) {
          currentSection = 'domain';
          i++; // 跳过表头
          continue;
        }

        // 跳过标题行
        if (line.includes('名称,服务商') || line.includes('域名,注册商')) {
          continue;
        }

        const values = line.split(',').map(v => v.trim());

        if (currentSection === 'vps' && values.length >= 9) {
          vpsData.push({
            name: values[0],
            provider: values[1],
            providerUrl: values[2],
            region: values[3],
            purchaseDate: values[4],
            expireDate: values[5],
            cost: Number(values[6]) || 0,
            currency: values[7] || 'CNY',
            billingCycle: values[8] || 'monthly',
            notes: values[9] || ''
          });
        } else if (currentSection === 'domain' && values.length >= 6) {
          domainData.push({
            domain: values[0],
            registrar: values[1],
            registerDate: values[2],
            expireDate: values[3],
            yearlyCost: Number(values[4]) || 0,
            autoRenew: values[5] || 'no',
            notes: values[6] || ''
          });
        }
      }

      return { vpsData, domainData };
    } catch (error) {
      console.error('解析CSV失败:', error);
      return null;
    }
  }

  // 清空所有数据
  clearAll() {
    localStorage.removeItem(this.VPS_KEY);
    localStorage.removeItem(this.DOMAIN_KEY);
    window.configManager.reset();
  }
}

// 导出单例
window.storageManager = new StorageManager();
