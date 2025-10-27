import { useMemo, useState } from 'react';
import { useDataContext } from '../context/DataContext.jsx';
import { formatDate, formatDateTime, formatDuration } from '../utils/formatters.js';

const MyCenterPage = () => {
  const {
    user,
    pointsHistory,
    digitalHumans,
    generatedVideos,
    helpers: { updateUserName },
  } = useDataContext();

  const [nameInput, setNameInput] = useState(user.name);
  const [digitalHumanFilter, setDigitalHumanFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('created-desc');

  const earningHistory = useMemo(
    () => pointsHistory.filter((record) => record.type === '获取').slice(0, 6),
    [pointsHistory]
  );
  const spendingHistory = useMemo(
    () => pointsHistory.filter((record) => record.type === '消耗').slice(0, 6),
    [pointsHistory]
  );

  const filteredDigitalHumans = useMemo(() => {
    let list = digitalHumans;
    if (digitalHumanFilter === 'default') list = list.filter((item) => item.isDefault);
    if (digitalHumanFilter === 'custom') list = list.filter((item) => !item.isDefault);
    if (sortOrder === 'created-desc') {
      return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    if (sortOrder === 'created-asc') {
      return [...list].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
    return list;
  }, [digitalHumans, digitalHumanFilter, sortOrder]);

  const submitNameChange = (event) => {
    event.preventDefault();
    if (!nameInput.trim()) {
      alert('用户名不能为空');
      return;
    }
    const result = updateUserName(nameInput.trim());
    if (!result.success) {
      alert(result.message);
    } else {
      alert('用户名修改成功');
    }
  };

  return (
    <div className="section-grid">
      <header className="page-header">
        <div>
          <h1>我的控制台</h1>
          <p className="muted">查看个人资料、积分流向、数字人形象与视频产出。</p>
        </div>
        <div className="badge-group">
          <span className="badge">会员：{user.membership?.level || '未开通'}</span>
          <span className="badge">积分：{user.points}</span>
        </div>
      </header>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">个人信息</h2>
        </div>
        <form className="form-grid two-columns" onSubmit={submitNameChange}>
          <label>
            <span>用户名（每月限制一次）</span>
            <input value={nameInput} onChange={(event) => setNameInput(event.target.value)} />
          </label>
          <label>
            <span>会员到期时间</span>
            <input value={user.membership?.expiry ? formatDate(user.membership.expiry) : '未开通'} readOnly />
          </label>
          <button className="primary-button" type="submit" style={{ gridColumn: '1 / -1', width: 'fit-content' }}>
            保存
          </button>
        </form>
      </section>

      <div className="section-grid two-columns">
        <section className="section-card">
          <h2 className="section-card__title">积分获取记录</h2>
          {earningHistory.length === 0 ? (
            <div className="muted">暂无记录</div>
          ) : (
            <ul className="list">
              {earningHistory.map((record) => (
                <li key={record.id} className="list-item">
                  <div className="flex-between">
                    <strong>{record.reason}</strong>
                    <span className="highlight">+{record.amount}</span>
                  </div>
                  <span className="muted">{formatDateTime(record.timestamp)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="section-card">
          <h2 className="section-card__title">积分消耗记录</h2>
          {spendingHistory.length === 0 ? (
            <div className="muted">暂无记录</div>
          ) : (
            <ul className="list">
              {spendingHistory.map((record) => (
                <li key={record.id} className="list-item">
                  <div className="flex-between">
                    <strong>{record.reason}</strong>
                    <span className="status-pill danger">-{record.amount}</span>
                  </div>
                  <span className="muted">余额：{record.balanceAfter}</span>
                  <span className="muted">{formatDateTime(record.timestamp)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="section-card">
        <div className="section-card__header">
          <div>
            <h2 className="section-card__title">我的数字人形象</h2>
            <p className="section-card__description">支持按默认/非默认及创建时间排序。</p>
          </div>
          <div className="chip-group">
            <select value={digitalHumanFilter} onChange={(event) => setDigitalHumanFilter(event.target.value)}>
              <option value="all">全部</option>
              <option value="default">默认数字人</option>
              <option value="custom">非默认</option>
            </select>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="created-desc">创建时间 · 倒序</option>
              <option value="created-asc">创建时间 · 正序</option>
            </select>
          </div>
        </div>
        {filteredDigitalHumans.length === 0 ? (
          <div className="muted">暂无数字人形象</div>
        ) : (
          <div className="section-grid two-columns">
            {filteredDigitalHumans.map((human) => (
              <article key={human.id} className="list-item" style={{ background: '#fff', border: '1px solid #ede9fe' }}>
                <div className="flex-between">
                  <h3 style={{ margin: 0 }}>{human.name}</h3>
                  <span className="muted">{human.isDefault ? '默认' : '自定义'}</span>
                </div>
                <p className="muted">{human.voiceProfile}</p>
                <p className="muted">创建时间：{formatDateTime(human.createdAt)}</p>
                <div className="tag-list">
                  {(human.tags || []).map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">视频列表</h2>
        </div>
        {generatedVideos.length === 0 ? (
          <div className="muted">尚未生成视频。</div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>标题</th>
                  <th>类型</th>
                  <th>时长</th>
                  <th>生成时间</th>
                  <th>消耗积分</th>
                </tr>
              </thead>
              <tbody>
                {generatedVideos.map((video) => (
                  <tr key={video.id}>
                    <td>{video.title}</td>
                    <td>{video.type}</td>
                    <td>{formatDuration(video.duration)}</td>
                    <td>{formatDateTime(video.createdAt)}</td>
                    <td>{video.costPoints}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default MyCenterPage;
