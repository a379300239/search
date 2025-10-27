import { useMemo, useState } from 'react';
import { useDataContext } from '../context/DataContext.jsx';
import { formatCurrency, formatDateTime } from '../utils/formatters.js';

const PointsCenterPage = () => {
  const {
    user,
    membershipPackages,
    membershipRecords,
    pointPurchases,
    pointsHistory,
    systemConfig,
    helpers: { purchaseMembership, purchasePoints },
  } = useDataContext();

  const [purchaseAmount, setPurchaseAmount] = useState(100);

  const stats = useMemo(() => {
    const totalEarn = pointsHistory
      .filter((item) => item.type === '获取')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalSpend = pointsHistory
      .filter((item) => item.type === '消耗')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return { totalEarn, totalSpend };
  }, [pointsHistory]);

  const submitPointsPurchase = (event) => {
    event.preventDefault();
    const result = purchasePoints(purchaseAmount);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert(`已成功购买 ${result.points} 积分。`);
  };

  return (
    <div className="section-grid">
      <header className="page-header">
        <div>
          <h1>积分与会员中心</h1>
          <p className="muted">开通会员解锁积分购买权限，并查看积分获取与消耗记录。</p>
        </div>
        <div className="badge-group">
          <span className="badge">当前积分：{user.points}</span>
          <span className="badge">当前会员：{user.membership?.level || '未开通'}</span>
        </div>
      </header>

      <section className="section-card">
        <div className="stat-grid">
          <div className="stat-card">
            <span className="muted">累计获取积分</span>
            <span className="stat-card__value">{stats.totalEarn}</span>
          </div>
          <div className="stat-card">
            <span className="muted">累计消耗积分</span>
            <span className="stat-card__value">{stats.totalSpend}</span>
          </div>
          <div className="stat-card">
            <span className="muted">会员到期时间</span>
            <span className="stat-card__value">
              {user.membership?.expiry ? new Date(user.membership.expiry).toLocaleDateString('zh-CN') : '未开通'}
            </span>
          </div>
        </div>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <div>
            <h2 className="section-card__title">会员套餐</h2>
            <p className="section-card__description">解锁积分购买权限，并享受每月赠送积分。</p>
          </div>
        </div>
        <div className="section-grid two-columns">
          {membershipPackages.map((pkg) => (
            <article key={pkg.id} className="list-item" style={{ background: '#fff', border: '1px solid #e0e7ff' }}>
              <h3 style={{ margin: 0 }}>{pkg.name}</h3>
              <p className="muted">时长：{pkg.durationMonths} 个月</p>
              <p className="muted">价格：{formatCurrency(pkg.price)}</p>
              <ul className="tag-list">
                {pkg.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
                <li>每月赠送 {pkg.giftPoints} 积分</li>
              </ul>
              <button
                className="primary-button"
                type="button"
                onClick={() => {
                  const result = purchaseMembership(pkg.id);
                  if (!result.success) {
                    alert(result.message);
                  } else {
                    alert(`${pkg.name} 已开通，积分已到账`);
                  }
                }}
              >
                立即开通
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <div>
            <h2 className="section-card__title">积分购买</h2>
            <p className="section-card__description">
              会员可按照 1 元兑换 {systemConfig?.pointsExchangeRate || 10} 积分的比例购买，最低购买 10 元。
            </p>
          </div>
        </div>
        <form className="form-grid two-columns" onSubmit={submitPointsPurchase}>
          <label>
            <span>购买金额（元）</span>
            <input
              type="number"
              min={10}
              step={10}
              value={purchaseAmount}
              onChange={(event) => setPurchaseAmount(Number(event.target.value))}
            />
          </label>
          <label>
            <span>预计获得积分</span>
            <input value={purchaseAmount * (systemConfig?.pointsExchangeRate || 10)} readOnly />
          </label>
          <div className="flex-row" style={{ gridColumn: '1 / -1' }}>
            <button className="primary-button" type="submit">
              立即购买
            </button>
          </div>
        </form>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">积分获取与消耗记录</h2>
          <span className="badge">最近 {pointsHistory.length} 条</span>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>类型</th>
                <th>原因</th>
                <th>积分</th>
                <th>余额</th>
                <th>时间</th>
              </tr>
            </thead>
            <tbody>
              {pointsHistory.map((record) => (
                <tr key={record.id}>
                  <td>
                    <span className={`status-pill ${record.type === '获取' ? 'success' : 'danger'}`}>
                      {record.type}
                    </span>
                  </td>
                  <td>{record.reason}</td>
                  <td>{record.type === '获取' ? `+${record.amount}` : `-${record.amount}`}</td>
                  <td>{record.balanceAfter}</td>
                  <td>{formatDateTime(record.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="section-grid two-columns">
        <section className="section-card">
          <h2 className="section-card__title">会员开通记录</h2>
          {membershipRecords.length === 0 ? (
            <div className="muted">暂无记录</div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>套餐</th>
                    <th>支付金额</th>
                    <th>赠送积分</th>
                    <th>开通时间</th>
                    <th>到期时间</th>
                  </tr>
                </thead>
                <tbody>
                  {membershipRecords.map((record) => (
                    <tr key={record.id}>
                      <td>{record.packageName}</td>
                      <td>{formatCurrency(record.price)}</td>
                      <td>{record.giftPoints}</td>
                      <td>{formatDateTime(record.purchasedAt)}</td>
                      <td>{new Date(record.expiry).toLocaleDateString('zh-CN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="section-card">
          <h2 className="section-card__title">积分购买记录</h2>
          {pointPurchases.length === 0 ? (
            <div className="muted">暂无记录</div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>订单号</th>
                    <th>金额</th>
                    <th>兑换积分</th>
                    <th>时间</th>
                  </tr>
                </thead>
                <tbody>
                  {pointPurchases.map((record) => (
                    <tr key={record.id}>
                      <td>{record.id}</td>
                      <td>{formatCurrency(record.amountYuan)}</td>
                      <td>{record.points}</td>
                      <td>{formatDateTime(record.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default PointsCenterPage;
