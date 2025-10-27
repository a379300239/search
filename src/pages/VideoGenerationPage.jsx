import { useMemo, useState } from 'react';
import { useDataContext } from '../context/DataContext.jsx';
import { formatDateTime, formatDuration } from '../utils/formatters.js';
import { uid } from '../utils/id.js';

const defaultComboSegment = () => ({
  id: uid('segment'),
  paragraph: '',
  type: 'digital-human',
  assetId: '',
  duration: 20,
});

const VideoGenerationPage = () => {
  const {
    scriptDrafts,
    digitalHumans,
    generatedVideos,
    systemConfig,
    helpers: { registerVideo },
  } = useDataContext();

  const [digitalHumanForm, setDigitalHumanForm] = useState({
    title: '数字人宣传片',
    scriptId: scriptDrafts[0]?.id || '',
    humanId: digitalHumans[0]?.id || '',
    duration: 60,
  });

  const [mixMode, setMixMode] = useState('upload');
  const [mixUploadForm, setMixUploadForm] = useState({
    title: '混剪素材合集',
    files: [],
  });
  const [mixAiForm, setMixAiForm] = useState({
    title: 'AI 混剪宣传片',
    keywords: '',
    style: '',
    duration: 60,
  });

  const [comboForm, setComboForm] = useState({
    title: '数字人 + 混剪组合',
    scriptId: scriptDrafts[0]?.id || '',
    segments: [defaultComboSegment()],
  });

  const digitalHumanCostPerTenSeconds = systemConfig.pointsConsumption.digitalHumanPerTenSeconds;
  const mixUploadCostPerVideo = systemConfig.pointsConsumption.mixUploadPerVideo;
  const mixAiCostPerMinute = systemConfig.pointsConsumption.mixAiPerMinute;

  const handleDigitalHumanChange = (key, value) => {
    setDigitalHumanForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitDigitalHuman = (event) => {
    event.preventDefault();
    if (!digitalHumanForm.humanId || !digitalHumanForm.scriptId) {
      alert('请选择数字人和脚本。');
      return;
    }
    const duration = Math.max(10, Number(digitalHumanForm.duration || 0));
    const unit = Math.ceil(duration / 10);
    const cost = unit * digitalHumanCostPerTenSeconds;
    const human = digitalHumans.find((item) => item.id === digitalHumanForm.humanId);
    const payload = {
      title: digitalHumanForm.title || `${human?.name || '数字人'}宣传片`,
      type: '纯数字人',
      subtype: human ? `${human.name}` : '数字人',
      duration,
      metadata: {
        humanId: digitalHumanForm.humanId,
        scriptId: digitalHumanForm.scriptId,
      },
    };
    const result = registerVideo(payload, cost, `纯数字人视频生成（${human?.name || '数字人'} · ${duration} 秒）`);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert('生成任务已创建，积分扣减成功。');
  };

  const submitMixUpload = (event) => {
    event.preventDefault();
    if (!mixUploadForm.files.length) {
      alert('请上传至少一个混剪素材视频。');
      return;
    }
    const cost = mixUploadForm.files.length * mixUploadCostPerVideo;
    const payload = {
      title: mixUploadForm.title || '混剪素材合集',
      type: '纯混剪',
      subtype: '本地上传',
      duration: mixUploadForm.files.length * 30,
      metadata: {
        files: mixUploadForm.files,
      },
    };
    const result = registerVideo(payload, cost, `本地混剪素材生成（${mixUploadForm.files.length} 个片段）`);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert('混剪任务已提交。');
    setMixUploadForm({ title: mixUploadForm.title, files: [] });
  };

  const submitMixAi = (event) => {
    event.preventDefault();
    if (!mixAiForm.keywords) {
      alert('请输入混剪主题关键词。');
      return;
    }
    const duration = Math.min(Math.max(Number(mixAiForm.duration || 0), 15), 180);
    const minutes = Math.ceil(duration / 60);
    const cost = minutes * mixAiCostPerMinute;
    const payload = {
      title: mixAiForm.title || 'AI 混剪生成',
      type: '纯混剪',
      subtype: 'AI 生成',
      duration,
      metadata: {
        keywords: mixAiForm.keywords,
        style: mixAiForm.style,
      },
    };
    const result = registerVideo(payload, cost, `AI 混剪生成（${duration} 秒）`);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert('AI 混剪任务创建成功。');
  };

  const addComboSegment = () => {
    setComboForm((prev) => ({
      ...prev,
      segments: [...prev.segments, defaultComboSegment()],
    }));
  };

  const updateComboSegment = (segmentId, updates) => {
    setComboForm((prev) => ({
      ...prev,
      segments: prev.segments.map((segment) =>
        segment.id === segmentId ? { ...segment, ...updates } : segment
      ),
    }));
  };

  const removeComboSegment = (segmentId) => {
    setComboForm((prev) => ({
      ...prev,
      segments: prev.segments.length > 1 ? prev.segments.filter((segment) => segment.id !== segmentId) : prev.segments,
    }));
  };

  const submitCombo = (event) => {
    event.preventDefault();
    if (!comboForm.scriptId) {
      alert('请先选择脚本草稿。');
      return;
    }
    const validSegments = comboForm.segments.filter((segment) => segment.paragraph.trim());
    if (!validSegments.length) {
      alert('请至少填写一个文案段落。');
      return;
    }

    const pointsConsumption = validSegments.reduce((total, segment) => {
      const safeDuration = Math.max(10, Number(segment.duration || 0));
      if (segment.type === 'digital-human') {
        return total + Math.ceil(safeDuration / 10) * digitalHumanCostPerTenSeconds;
      }
      if (segment.type === 'mix-ai') {
        return total + Math.ceil(safeDuration / 60) * mixAiCostPerMinute;
      }
      return total + mixUploadCostPerVideo;
    }, 0);

    const payload = {
      title: comboForm.title || '组合视频',
      type: '数字人+混剪',
      subtype: `${validSegments.length} 段落绑定`,
      duration: validSegments.reduce((total, item) => total + Number(item.duration || 0), 0),
      metadata: {
        scriptId: comboForm.scriptId,
        segments: validSegments,
      },
    };

    const result = registerVideo(payload, pointsConsumption, `数字人+混剪生成（${validSegments.length} 段落）`);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert('组合视频任务创建成功。');
  };

  const recentVideos = useMemo(() => generatedVideos.slice(0, 6), [generatedVideos]);

  return (
    <div className="section-grid">
      <header className="page-header">
        <div>
          <h1>视频生成中心</h1>
          <p className="muted">支持纯数字人、纯混剪与数字人+混剪三种模式，积分消耗实时计算。</p>
        </div>
        <div className="badge-group">
          <span className="badge">数字人：{digitalHumanCostPerTenSeconds} 积分 / 10 秒</span>
          <span className="badge">混剪（上传）：{mixUploadCostPerVideo} 积分 / 视频</span>
          <span className="badge">混剪（AI）：{mixAiCostPerMinute} 积分 / 分钟</span>
        </div>
      </header>

      <div className="section-grid">
        <section className="section-card">
          <div className="section-card__header">
            <div>
              <h2 className="section-card__title">纯数字人生成</h2>
              <p className="section-card__description">
                选择数字人和脚本草稿，设置时长后即可生成数字人视频任务。
              </p>
            </div>
          </div>
          <form className="form-grid two-columns" onSubmit={submitDigitalHuman}>
            <label>
              <span>绑定脚本</span>
              <select
                value={digitalHumanForm.scriptId}
                onChange={(event) => handleDigitalHumanChange('scriptId', event.target.value)}
              >
                {scriptDrafts.length === 0 && <option value="">暂无脚本草稿</option>}
                {scriptDrafts.map((draft) => (
                  <option key={draft.id} value={draft.id}>
                    {draft.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>数字人形象</span>
              <select
                value={digitalHumanForm.humanId}
                onChange={(event) => handleDigitalHumanChange('humanId', event.target.value)}
              >
                {digitalHumans.map((human) => (
                  <option key={human.id} value={human.id}>
                    {human.name} {human.isDefault ? '（默认）' : ''}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>视频标题</span>
              <input
                value={digitalHumanForm.title}
                onChange={(event) => handleDigitalHumanChange('title', event.target.value)}
                placeholder="请输入视频标题"
              />
            </label>
            <label>
              <span>视频时长（秒）</span>
              <input
                type="number"
                min={10}
                max={600}
                value={digitalHumanForm.duration}
                onChange={(event) => handleDigitalHumanChange('duration', event.target.value)}
              />
            </label>
            <div className="flex-row" style={{ gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
              <button className="primary-button" type="submit">
                创建数字人视频任务
              </button>
            </div>
          </form>
        </section>

        <section className="section-card">
          <h2 className="section-card__title">纯混剪生成</h2>
          <div className="chip-group">
            <button
              type="button"
              className={mixMode === 'upload' ? 'primary-button' : 'secondary-button'}
              onClick={() => setMixMode('upload')}
            >
              本地上传
            </button>
            <button
              type="button"
              className={mixMode === 'ai' ? 'primary-button' : 'secondary-button'}
              onClick={() => setMixMode('ai')}
            >
              AI 生成
            </button>
          </div>
          {mixMode === 'upload' ? (
            <form className="form-grid" onSubmit={submitMixUpload}>
              <label>
                <span>视频标题</span>
                <input
                  value={mixUploadForm.title}
                  onChange={(event) => setMixUploadForm((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="如：工程救援混剪"
                />
              </label>
              <label>
                <span>上传素材（支持 MP4/MOV/AVI）</span>
                <input
                  type="file"
                  accept="video/mp4,video/quicktime,video/x-msvideo"
                  multiple
                  onChange={(event) =>
                    setMixUploadForm((prev) => ({
                      ...prev,
                      files: Array.from(event.target.files || []).map((file) => file.name),
                    }))
                  }
                />
              </label>
              {mixUploadForm.files.length > 0 && (
                <div className="list-item">
                  <strong>已选择 {mixUploadForm.files.length} 个片段</strong>
                  <ul className="tag-list">
                    {mixUploadForm.files.map((file) => (
                      <li key={file}>{file}</li>
                    ))}
                  </ul>
                </div>
              )}
              <button className="primary-button" type="submit">
                创建混剪生成任务
              </button>
            </form>
          ) : (
            <form className="form-grid" onSubmit={submitMixAi}>
              <label>
                <span>混剪主题关键词</span>
                <input
                  value={mixAiForm.keywords}
                  onChange={(event) => setMixAiForm((prev) => ({ ...prev, keywords: event.target.value }))}
                  placeholder="如：水下作业事故、潜水员救援"
                  required
                />
              </label>
              <label>
                <span>风格要求</span>
                <input
                  value={mixAiForm.style}
                  onChange={(event) => setMixAiForm((prev) => ({ ...prev, style: event.target.value }))}
                  placeholder="如：紧张感、专业性、纪实风"
                />
              </label>
              <label>
                <span>生成时长（15秒 - 180秒）</span>
                <input
                  type="number"
                  min={15}
                  max={180}
                  value={mixAiForm.duration}
                  onChange={(event) => setMixAiForm((prev) => ({ ...prev, duration: event.target.value }))}
                />
              </label>
              <button className="primary-button" type="submit">
                提交 AI 混剪任务
              </button>
            </form>
          )}
        </section>

        <section className="section-card">
          <div className="section-card__header">
            <div>
              <h2 className="section-card__title">数字人 + 混剪组合</h2>
              <p className="section-card__description">
                根据段落拆分文案，与数字人或混剪素材进行一一绑定，系统自动生成组合视频。
              </p>
            </div>
            <button className="secondary-button" type="button" onClick={addComboSegment}>
              新增段落
            </button>
          </div>
          <form className="form-grid" onSubmit={submitCombo}>
            <label>
              <span>绑定脚本</span>
              <select
                value={comboForm.scriptId}
                onChange={(event) => setComboForm((prev) => ({ ...prev, scriptId: event.target.value }))}
              >
                {scriptDrafts.length === 0 && <option value="">暂无脚本草稿</option>}
                {scriptDrafts.map((draft) => (
                  <option key={draft.id} value={draft.id}>
                    {draft.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>视频标题</span>
              <input
                value={comboForm.title}
                onChange={(event) => setComboForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="请输入视频标题"
              />
            </label>
            <div className="divider" />
            {comboForm.segments.map((segment, index) => (
              <div key={segment.id} className="list-item" style={{ background: '#f9fafb' }}>
                <div className="flex-between">
                  <strong>段落 {index + 1}</strong>
                  <div className="chip-group">
                    <select
                      value={segment.type}
                      onChange={(event) =>
                        updateComboSegment(segment.id, { type: event.target.value })
                      }
                    >
                      <option value="digital-human">数字人片段</option>
                      <option value="mix-upload">混剪片段 · 上传</option>
                      <option value="mix-ai">混剪片段 · AI</option>
                    </select>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => removeComboSegment(segment.id)}
                    >
                      删除
                    </button>
                  </div>
                </div>
                <label>
                  <span>文案内容</span>
                  <textarea
                    rows={3}
                    value={segment.paragraph}
                    onChange={(event) =>
                      updateComboSegment(segment.id, { paragraph: event.target.value })
                    }
                    placeholder="请输入该段落的播报文案"
                  />
                </label>
                <div className="form-grid two-columns">
                  {segment.type === 'digital-human' ? (
                    <label>
                      <span>数字人形象</span>
                      <select
                        value={segment.assetId}
                        onChange={(event) =>
                          updateComboSegment(segment.id, { assetId: event.target.value })
                        }
                      >
                        <option value="">请选择数字人</option>
                        {digitalHumans.map((human) => (
                          <option key={human.id} value={human.id}>
                            {human.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <label>
                      <span>素材描述</span>
                      <input
                        value={segment.assetId}
                        onChange={(event) =>
                          updateComboSegment(segment.id, { assetId: event.target.value })
                        }
                        placeholder={segment.type === 'mix-ai' ? '请输入 AI 混剪主题' : '请输入素材文件名称'}
                      />
                    </label>
                  )}
                  <label>
                    <span>片段时长（秒）</span>
                    <input
                      type="number"
                      min={10}
                      max={240}
                      value={segment.duration}
                      onChange={(event) =>
                        updateComboSegment(segment.id, {
                          duration: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
            <button className="primary-button" type="submit">
              创建组合视频任务
            </button>
          </form>
        </section>
      </div>

      <section className="section-card">
        <div className="section-card__header">
          <div>
            <h2 className="section-card__title">最近生成任务</h2>
            <p className="section-card__description">
              显示最近 6 条生成记录，可快速查看消耗积分与生成详情。
            </p>
          </div>
        </div>
        {recentVideos.length === 0 ? (
          <div className="muted">暂未生成视频。</div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>标题</th>
                  <th>类型</th>
                  <th>时长</th>
                  <th>积分消耗</th>
                  <th>创建时间</th>
                </tr>
              </thead>
              <tbody>
                {recentVideos.map((video) => (
                  <tr key={video.id}>
                    <td>{video.title}</td>
                    <td>{video.type}</td>
                    <td>{formatDuration(video.duration)}</td>
                    <td>{video.costPoints}</td>
                    <td>{formatDateTime(video.createdAt)}</td>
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

export default VideoGenerationPage;
