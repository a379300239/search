import { useMemo, useState } from 'react';
import { useDataContext } from '../context/DataContext.jsx';
import { formatDateTime } from '../utils/formatters.js';

const DigitalHumanPage = () => {
  const {
    digitalHumans,
    helpers: { addDigitalHuman, updateDigitalHuman, removeDigitalHumans, toggleDigitalHumanDefault },
  } = useDataContext();

  const [newHumanForm, setNewHumanForm] = useState({
    name: '',
    description: '',
    avatar: '',
    voiceProfile: '',
    voiceSource: '系统声音库',
    tags: '',
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const stats = useMemo(() => {
    const defaults = digitalHumans.filter((item) => item.isDefault).length;
    const customs = digitalHumans.length - defaults;
    return { defaults, customs };
  }, [digitalHumans]);

  const resetForm = () => {
    setNewHumanForm({
      name: '',
      description: '',
      avatar: '',
      voiceProfile: '',
      voiceSource: '系统声音库',
      tags: '',
    });
  };

  const submitNewHuman = (event) => {
    event.preventDefault();
    if (!newHumanForm.name || !newHumanForm.avatar || !newHumanForm.voiceProfile) {
      alert('请完整填写名称、形象链接和声音信息');
      return;
    }
    const payload = {
      ...newHumanForm,
      tags: newHumanForm.tags
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };
    addDigitalHuman(payload);
    resetForm();
    alert('新增数字人成功');
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const batchDelete = () => {
    if (selectedIds.length === 0) {
      alert('请先勾选需要删除的数字人');
      return;
    }
    const allowDelete = selectedIds.filter((id) => {
      const human = digitalHumans.find((item) => item.id === id);
      return human && !human.isDefault;
    });
    if (allowDelete.length === 0) {
      alert('默认数字人不可删除');
      return;
    }
    if (window.confirm(`确定删除 ${allowDelete.length} 位数字人？`)) {
      removeDigitalHumans(allowDelete);
      setSelectedIds([]);
    }
  };

  const startEdit = (human) => {
    setEditingId(human.id);
    setEditForm({
      name: human.name,
      description: human.description || '',
      avatar: human.avatar || '',
      voiceProfile: human.voiceProfile || '',
      voiceSource: human.voiceSource || '',
      tags: (human.tags || []).join(', '),
    });
  };

  const submitEdit = (event) => {
    event.preventDefault();
    if (!editingId) return;
    updateDigitalHuman(editingId, {
      ...editForm,
      tags: editForm.tags
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    });
    setEditingId(null);
    alert('保存成功');
  };

  return (
    <div className="section-grid">
      <header className="page-header">
        <div>
          <h1>数字人管理</h1>
          <p className="muted">维护数字人形象、声音与标签，默认数字人不可删除。</p>
        </div>
        <div className="badge-group">
          <span className="badge">默认：{stats.defaults}</span>
          <span className="badge">自定义：{stats.customs}</span>
          <button className="secondary-button" type="button" onClick={batchDelete}>
            删除选中
          </button>
        </div>
      </header>

      <section className="section-card">
        <h2 className="section-card__title">新增数字人</h2>
        <form className="form-grid two-columns" onSubmit={submitNewHuman}>
          <label>
            <span>名称</span>
            <input
              value={newHumanForm.name}
              onChange={(event) => setNewHumanForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="请输入数字人名称"
              required
            />
          </label>
          <label>
            <span>形象视频地址</span>
            <input
              value={newHumanForm.avatar}
              onChange={(event) => setNewHumanForm((prev) => ({ ...prev, avatar: event.target.value }))}
              placeholder="请输入竖版视频链接或封面图"
              required
            />
          </label>
          <label>
            <span>声音类型</span>
            <input
              value={newHumanForm.voiceProfile}
              onChange={(event) => setNewHumanForm((prev) => ({ ...prev, voiceProfile: event.target.value }))}
              placeholder="如：女声·标准普通话"
              required
            />
          </label>
          <label>
            <span>声音来源</span>
            <select
              value={newHumanForm.voiceSource}
              onChange={(event) => setNewHumanForm((prev) => ({ ...prev, voiceSource: event.target.value }))}
            >
              <option value="系统声音库">系统声音库</option>
              <option value="自定义音频上传">自定义音频上传</option>
            </select>
          </label>
          <label style={{ gridColumn: '1 / -1' }}>
            <span>形象描述</span>
            <textarea
              rows={3}
              value={newHumanForm.description}
              onChange={(event) => setNewHumanForm((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="请描述形象适用场景"
            />
          </label>
          <label style={{ gridColumn: '1 / -1' }}>
            <span>标签（使用逗号分隔）</span>
            <input
              value={newHumanForm.tags}
              onChange={(event) => setNewHumanForm((prev) => ({ ...prev, tags: event.target.value }))}
              placeholder="如：专业, 亲和"
            />
          </label>
          <div className="flex-row" style={{ gridColumn: '1 / -1' }}>
            <button className="primary-button" type="submit">
              添加数字人
            </button>
            <button className="secondary-button" type="button" onClick={resetForm}>
              重置
            </button>
          </div>
        </form>
      </section>

      <section className="section-card">
        <div className="section-card__header">
          <h2 className="section-card__title">数字人列表</h2>
        </div>
        <div className="section-grid two-columns">
          {digitalHumans.map((human) => (
            <article key={human.id} className="list-item" style={{ background: '#fff', border: '1px solid #e2e8f0' }}>
              <div className="flex-between">
                <div className="flex-row" style={{ alignItems: 'center' }}>
                  {!human.isDefault && (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(human.id)}
                      onChange={() => toggleSelect(human.id)}
                      style={{ marginRight: '12px' }}
                    />
                  )}
                  <div>
                    <h3 style={{ margin: 0 }}>{human.name}</h3>
                    <p className="muted">{human.voiceProfile}</p>
                    <p className="muted">声音来源：{human.voiceSource}</p>
                  </div>
                </div>
                <img
                  src={human.avatar}
                  alt={human.name}
                  style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '12px' }}
                />
              </div>
              <p className="muted" style={{ minHeight: '48px' }}>{human.description || '—'}</p>
              <div className="tag-list">
                {(human.tags || []).map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </div>
              <div className="flex-between">
                <span className="muted">创建时间：{formatDateTime(human.createdAt)}</span>
                <div className="chip-group">
                  <button
                    type="button"
                    className={human.isDefault ? 'secondary-button' : 'primary-button'}
                    onClick={() => toggleDigitalHumanDefault(human.id, !human.isDefault)}
                  >
                    {human.isDefault ? '取消默认' : '设为默认'}
                  </button>
                  <button type="button" className="secondary-button" onClick={() => startEdit(human)}>
                    编辑
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {editingId && (
        <section className="section-card">
          <div className="section-card__header">
            <h2 className="section-card__title">编辑数字人</h2>
            <button className="secondary-button" type="button" onClick={() => setEditingId(null)}>
              取消
            </button>
          </div>
          <form className="form-grid two-columns" onSubmit={submitEdit}>
            <label>
              <span>名称</span>
              <input
                value={editForm.name}
                onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                required
              />
            </label>
            <label>
              <span>形象地址</span>
              <input
                value={editForm.avatar}
                onChange={(event) => setEditForm((prev) => ({ ...prev, avatar: event.target.value }))}
                required
              />
            </label>
            <label>
              <span>声音类型</span>
              <input
                value={editForm.voiceProfile}
                onChange={(event) => setEditForm((prev) => ({ ...prev, voiceProfile: event.target.value }))}
                required
              />
            </label>
            <label>
              <span>声音来源</span>
              <select
                value={editForm.voiceSource}
                onChange={(event) => setEditForm((prev) => ({ ...prev, voiceSource: event.target.value }))}
              >
                <option value="系统声音库">系统声音库</option>
                <option value="自定义音频上传">自定义音频上传</option>
              </select>
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              <span>形象描述</span>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(event) => setEditForm((prev) => ({ ...prev, description: event.target.value }))}
              />
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              <span>标签（逗号分隔）</span>
              <input
                value={editForm.tags}
                onChange={(event) => setEditForm((prev) => ({ ...prev, tags: event.target.value }))}
              />
            </label>
            <div className="flex-row" style={{ gridColumn: '1 / -1' }}>
              <button className="primary-button" type="submit">
                保存修改
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
};

export default DigitalHumanPage;
