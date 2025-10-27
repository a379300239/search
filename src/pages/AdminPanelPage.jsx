import { useMemo, useState } from 'react';
import { useDataContext } from '../context/DataContext.jsx';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters.js';

const AdminPanelPage = () => {
  const {
    adminUsers,
    scriptDrafts,
    generatedVideos,
    digitalHumans,
    pointsHistory,
    membershipPackages,
    systemConfig,
    helpers: {
      adjustPointsForUser,
      toggleUserFreeze,
      updateSystemConfig,
      updateMembershipPackages,
    },
  } = useDataContext();

  const [adjustInputs, setAdjustInputs] = useState({});
  const [configForm, setConfigForm] = useState(() => ({
    scriptPoints: systemConfig.pointsConsumption.scriptGeneration.points,
    scriptQuota: systemConfig.pointsConsumption.scriptGeneration.usageQuota,
    digitalHumanCost: systemConfig.pointsConsumption.digitalHumanPerTenSeconds,
    mixUploadCost: systemConfig.pointsConsumption.mixUploadPerVideo,
    mixAiCost: systemConfig.pointsConsumption.mixAiPerMinute,
    customVoiceCost: systemConfig.pointsConsumption.customVoice,
    exchangeRate: systemConfig.pointsExchangeRate,
    aiMin: systemConfig.videoLimits.aiMixDurationRange[0],
    aiMax: systemConfig.videoLimits.aiMixDurationRange[1],
    uploadMax: systemConfig.videoLimits.uploadMaxSizeMB,
  }));

  const [packageForms, setPackageForms] = useState(() =>
    membershipPackages.map((pkg) => ({
      ...pkg,
      benefitsText: pkg.benefits.join('\n'),
    }))
  );

  const stats = useMemo(() => {
    const activeUsers = adminUsers.filter((user) => !user.frozen).length;
    const frozenUsers = adminUsers.length - activeUsers;
    const totalScripts = scriptDrafts.length;
    const totalVideos = generatedVideos.length;
    const videoByType = generatedVideos.reduce((acc, video) => {
      acc[video.type] = (acc[video.type] || 0) + 1;
      return acc;
    }, {});
    const defaultHumans = digitalHumans.filter((item) => item.isDefault).length;
    const totalEarn = pointsHistory
      .filter((item) => item.type === '获取')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalSpend = pointsHistory
      .filter((item) => item.type === '消耗')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const topConsumptions = pointsHistory
      .filter((item) => item.type === '消耗')
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      activeUsers,
      frozenUsers,
      totalScripts,
      totalVideos,
      videoByType,
      defaultHumans,
      totalEarn,
      totalSpend,
      topConsumptions,
    };
  }, [adminUsers, scriptDrafts, generatedVideos, digitalHumans, pointsHistory]);

  const submitConfig = (event) => {
    event.preventDefault();
    const nextConfig = {
      ...systemConfig,
      pointsConsumption: {
        ...systemConfig.pointsConsumption,
        scriptGeneration: {
          ...systemConfig.pointsConsumption.scriptGeneration,
          points: Number(configForm.scriptPoints),
          usageQuota: Number(configForm.scriptQuota),
        },
        digitalHumanPerTenSeconds: Number(configForm.digitalHumanCost),
        mixUploadPerVideo: Number(configForm.mixUploadCost),
        mixAiPerMinute: Number(configForm.mixAiCost),
        customVoice: Number(configForm.customVoiceCost),
      },
      pointsExchangeRate: Number(configForm.exchangeRate),
      videoLimits: {
        ...systemConfig.videoLimits,
        aiMixDurationRange: [Number(configForm.aiMin), Number(configForm.aiMax)],
        uploadMaxSizeMB: Number(configForm.uploadMax),
      },
    };
    updateSystemConfig(nextConfig);
    alert('系统配置已保存');
  };

  const submitPackages = (event) => {
    event.preventDefault();
    const nextPackages = packageForms.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      durationMonths: Number(pkg.durationMonths),
      price: Number(pkg.price),
      giftPoints: Number(pkg.giftPoints),
      benefits: pkg.benefitsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    }));
    updateMembershipPackages(nextPackages);
    alert('会员套餐配置已更新');
  };

  return (
    <div className="section-grid">
      <header className="page-header">
        <div>
          <h1>后台管理中心</h1>
          <p className="muted">管理用户、积分与系统配置，掌握核心数据统计。</p>
        </div>
        <div className="badge-group">
          <span className="badge">用户总数：{adminUsers.length}</span>
          <span className="badge">活跃用户：{stats.activeUsers}</span>
          <span className="badge">冻结用户：{stats.frozenUsers}</span>
        </div>
      </header>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">用户管理</h2>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>用户名</th>
                <th>会员类型</th>
                <th>会员到期</th>
                <th>当前积分</th>
                <th>注册时间</th>
                <th>状态</th>
                <th>积分调整</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.membershipType || '非会员'}</td>
                  <td>{user.membershipExpiry ? formatDate(user.membershipExpiry) : '—'}</td>
                  <td>{user.points}</td>
                  <td>{formatDate(user.registeredAt)}</td>
                  <td>
                    <span className={`status-pill ${user.frozen ? 'danger' : user.status === 'warning' ? 'warning' : 'success'}`}>
                      {user.frozen ? '已冻结' : '正常'}
                    </span>
                  </td>
                  <td>
                    <div className="flex-row">
                      <input
                        type="number"
                        value={adjustInputs[user.id] || ''}
                        onChange={(event) =>
                          setAdjustInputs((prev) => ({ ...prev, [user.id]: event.target.value }))
                        }
                        placeholder="±积分"
                        style={{ width: '120px' }}
                      />
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => {
                          const delta = Number(adjustInputs[user.id]);
                          if (!delta) {
                            alert('请输入需要调整的积分值（正数或负数）。');
                            return;
                          }
                          const result = adjustPointsForUser(user.id, delta, '后台调整');
                          if (!result.success) {
                            alert(result.message);
                          } else {
                            alert('积分调整成功');
                            setAdjustInputs((prev) => ({ ...prev, [user.id]: '' }));
                          }
                        }}
                      >
                        提交
                      </button>
                    </div>
                  </td>
                  <td>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => toggleUserFreeze(user.id)}
                    >
                      {user.frozen ? '解冻' : '冻结'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">积分规则与视频参数配置</h2>
        </div>
        <form className="form-grid two-columns" onSubmit={submitConfig}>
          <label>
            <span>脚本生成消耗积分</span>
            <input
              type="number"
              value={configForm.scriptPoints}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, scriptPoints: event.target.value }))}
            />
          </label>
          <label>
            <span>脚本生成次数（1 积分对应次数）</span>
            <input
              type="number"
              value={configForm.scriptQuota}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, scriptQuota: event.target.value }))}
            />
          </label>
          <label>
            <span>纯数字人：每 10 秒积分</span>
            <input
              type="number"
              value={configForm.digitalHumanCost}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, digitalHumanCost: event.target.value }))}
            />
          </label>
          <label>
            <span>纯混剪（上传）：每个视频积分</span>
            <input
              type="number"
              value={configForm.mixUploadCost}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, mixUploadCost: event.target.value }))}
            />
          </label>
          <label>
            <span>纯混剪（AI）：每分钟积分</span>
            <input
              type="number"
              value={configForm.mixAiCost}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, mixAiCost: event.target.value }))}
            />
          </label>
          <label>
            <span>自定义声音积分</span>
            <input
              type="number"
              value={configForm.customVoiceCost}
              onChange={(event) =>
                setConfigForm((prev) => ({ ...prev, customVoiceCost: event.target.value }))
              }
            />
          </label>
          <label>
            <span>积分兑换比例（1 元可兑换积分数）</span>
            <input
              type="number"
              value={configForm.exchangeRate}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, exchangeRate: event.target.value }))}
            />
          </label>
          <label>
            <span>AI 混剪最小时长（秒）</span>
            <input
              type="number"
              value={configForm.aiMin}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, aiMin: event.target.value }))}
            />
          </label>
          <label>
            <span>AI 混剪最大时长（秒）</span>
            <input
              type="number"
              value={configForm.aiMax}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, aiMax: event.target.value }))}
            />
          </label>
          <label>
            <span>单个文件上传体积上限（MB）</span>
            <input
              type="number"
              value={configForm.uploadMax}
              onChange={(event) => setConfigForm((prev) => ({ ...prev, uploadMax: event.target.value }))}
            />
          </label>
          <button className="primary-button" type="submit" style={{ gridColumn: '1 / -1', width: 'fit-content' }}>
            保存配置
          </button>
        </form>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">会员套餐配置</h2>
        </div>
        <form className="section-grid two-columns" onSubmit={submitPackages}>
          {packageForms.map((pkg, index) => (
            <div key={pkg.id} className="list-item" style={{ background: '#fff', border: '1px solid #e0e7ff' }}>
              <label>
                <span>套餐名称</span>
                <input
                  value={pkg.name}
                  onChange={(event) =>
                    setPackageForms((prev) => {
                      const next = [...prev];
                      next[index] = { ...next[index], name: event.target.value };
                      return next;
                    })
                  }
                />
              </label>
              <label>
                <span>时长（月）</span>
                <input
                  type="number"
                  value={pkg.durationMonths}
                  onChange={(event) =>
                    setPackageForms((prev) => {
                      const next = [...prev];
                      next[index] = { ...next[index], durationMonths: event.target.value };
                      return next;
                    })
                  }
                />
              </label>
              <label>
                <span>价格（元）</span>
                <input
                  type="number"
                  value={pkg.price}
                  onChange={(event) =>
                    setPackageForms((prev) => {
                      const next = [...prev];
                      next[index] = { ...next[index], price: event.target.value };
                      return next;
                    })
                  }
                />
              </label>
              <label>
                <span>每月赠送积分</span>
                <input
                  type="number"
                  value={pkg.giftPoints}
                  onChange={(event) =>
                    setPackageForms((prev) => {
                      const next = [...prev];
                      next[index] = { ...next[index], giftPoints: event.target.value };
                      return next;
                    })
                  }
                />
              </label>
              <label>
                <span>权益描述（每行一条）</span>
                <textarea
                  rows={4}
                  value={pkg.benefitsText}
                  onChange={(event) =>
                    setPackageForms((prev) => {
                      const next = [...prev];
                      next[index] = { ...next[index], benefitsText: event.target.value };
                      return next;
                    })
                  }
                />
              </label>
            </div>
          ))}
          <button className="primary-button" type="submit" style={{ gridColumn: '1 / -1', width: 'fit-content' }}>
            保存会员套餐
          </button>
        </form>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">数据统计</h2>
        </div>
        <div className="stat-grid">
          <div className="stat-card">
            <span className="muted">脚本草稿总量</span>
            <span className="stat-card__value">{stats.totalScripts}</span>
          </div>
          <div className="stat-card">
            <span className="muted">视频生成总量</span>
            <span className="stat-card__value">{stats.totalVideos}</span>
            <div className="muted">
              {Object.entries(stats.videoByType).map(([type, count]) => (
                <div key={type}>{type}：{count}</div>
              ))}
            </div>
          </div>
          <div className="stat-card">
            <span className="muted">默认数字人数量</span>
            <span className="stat-card__value">{stats.defaultHumans}</span>
          </div>
          <div className="stat-card">
            <span className="muted">累计积分发放</span>
            <span className="stat-card__value">{stats.totalEarn}</span>
          </div>
          <div className="stat-card">
            <span className="muted">累计积分消耗</span>
            <span className="stat-card__value">{stats.totalSpend}</span>
          </div>
        </div>
        <div className="card-divider" />
        <div>
          <h3>Top 积分消耗记录</h3>
          {stats.topConsumptions.length === 0 ? (
            <div className="muted">暂无消耗记录。</div>
          ) : (
            <ul className="list">
              {stats.topConsumptions.map((item) => (
                <li key={item.id} className="list-item">
                  <strong>{item.reason}</strong>
                  <span className="muted">消耗：{item.amount} 积分</span>
                  <span className="muted">时间：{formatDateTime(item.timestamp)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminPanelPage;
