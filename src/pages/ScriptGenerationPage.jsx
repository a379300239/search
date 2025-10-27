import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { useDataContext } from '../context/DataContext.jsx';
import { formatDateTime } from '../utils/formatters.js';

const createEmptyForm = (questionFields) =>
  questionFields.reduce((acc, item) => {
    acc[item.key] = '';
    return acc;
  }, {});

const ScriptGenerationPage = () => {
  const {
    scriptDrafts,
    helpers: { addScriptDraft, addScriptDraftsBulk },
    constants: { questionFields, headerMap },
  } = useDataContext();
  const [manualForm, setManualForm] = useState(() => createEmptyForm(questionFields));
  const [importResult, setImportResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleManualChange = (key, value) => {
    setManualForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleManualSubmit = (event) => {
    event.preventDefault();
    const hasContent = Object.values(manualForm).some((value) => value && value.trim());
    if (!hasContent) {
      alert('请先完整填写至少一个问题的内容。');
      return;
    }
    addScriptDraft(manualForm, '手动录入');
    setManualForm(createEmptyForm(questionFields));
    alert('脚本草稿创建成功，可在下方草稿列表查看。');
  };

  const handleExcelUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      if (!sheetData.length) {
        throw new Error('Excel 内容为空');
      }

      const headers = sheetData[0].map((headerCell) => String(headerCell || '').trim());
      const rows = sheetData.slice(1);
      const parsedRows = rows
        .map((row) => {
          const record = {};
          headers.forEach((headerTitle, columnIndex) => {
            const key = headerMap[headerTitle];
            if (!key) return;
            const cellValue = row[columnIndex];
            record[key] = cellValue === undefined || cellValue === null ? '' : String(cellValue).trim();
          });
          return record;
        })
        .filter((record) => Object.values(record).some((value) => value));

      const drafts = addScriptDraftsBulk(parsedRows);
      setImportResult({
        fileName: file.name,
        imported: drafts.length,
        total: parsedRows.length,
      });

      if (drafts.length) {
        alert(`成功导入 ${drafts.length} 条脚本草稿。`);
      } else {
        alert('未识别到可用数据，请确认表头与模板一致。');
      }
    } catch (error) {
      console.error(error);
      alert(`导入失败：${error.message || '请检查 Excel 模板'}`);
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  };

  const draftsByDate = useMemo(
    () =>
      scriptDrafts.reduce((acc, draft) => {
        const date = draft.createdAt?.slice(0, 10) || '未知日期';
        if (!acc[date]) acc[date] = [];
        acc[date].push(draft);
        return acc;
      }, {}),
    [scriptDrafts]
  );

  return (
    <div className="section-grid">
      <header className="page-header">
        <div>
          <h1>脚本生成中心</h1>
          <p className="muted">
            支持 Excel 批量导入与手动录入两种方式，系统自动识别七问结构并生成脚本草稿。
          </p>
        </div>
        <div className="chip-group">
          <span className="chip">Excel 表头需与七问模板一致</span>
          <span className="chip">支持批量导入</span>
        </div>
      </header>

      <div className="section-grid two-columns">
        <section className="section-card">
          <div className="section-card__header">
            <div>
              <h2 className="section-card__title">Excel 批量导入</h2>
              <p className="section-card__description">
                上传包含七个关键问题的 Excel 文件，系统将自动解析并生成脚本草稿。
              </p>
            </div>
            <label className="primary-button" style={{ cursor: 'pointer' }}>
              选择文件
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleExcelUpload}
                style={{ display: 'none' }}
                disabled={loading}
              />
            </label>
          </div>
          {importResult && (
            <div className="list-item">
              <strong>最近一次导入</strong>
              <span className="muted">文件：{importResult.fileName}</span>
              <span className="muted">
                成功：{importResult.imported} 条 / 识别总数：{importResult.total} 条
              </span>
            </div>
          )}
          <ul className="tag-list">
            {questionFields.map((item) => (
              <li key={item.key}>{item.label}</li>
            ))}
          </ul>
        </section>

        <section className="section-card">
          <h2 className="section-card__title">手动文本录入</h2>
          <form className="form-grid" onSubmit={handleManualSubmit}>
            {questionFields.map((item) => (
              <label key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span>{item.label}</span>
                <textarea
                  rows={item.key === 'product' ? 3 : 4}
                  value={manualForm[item.key]}
                  onChange={(event) => handleManualChange(item.key, event.target.value)}
                  placeholder="请输入内容"
                  required={item.key === 'product'}
                />
              </label>
            ))}
            <div className="flex-row" style={{ marginTop: '8px' }}>
              <button className="primary-button" type="submit">
                生成脚本草稿
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setManualForm(createEmptyForm(questionFields))}
              >
                清空表单
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="section-card">
        <div className="section-card__header">
          <div>
            <h2 className="section-card__title">脚本草稿库</h2>
            <p className="section-card__description">
              展示所有生成的脚本草稿，可用于后续视频生成的文案基础。
            </p>
          </div>
          <span className="badge">共 {scriptDrafts.length} 条草稿</span>
        </div>
        {scriptDrafts.length === 0 ? (
          <div className="muted">暂未生成任何脚本草稿，请先导入或录入内容。</div>
        ) : (
          Object.entries(draftsByDate).map(([date, drafts]) => (
            <div key={date} style={{ display: 'grid', gap: '16px' }}>
              <div className="badge" style={{ width: 'fit-content' }}>
                {date}
              </div>
              {drafts.map((draft) => (
                <article
                  key={draft.id}
                  className="list-item"
                  style={{ background: '#fff', border: '1px solid #e0e7ff' }}
                >
                  <div className="flex-between">
                    <h3 style={{ margin: 0 }}>{draft.title}</h3>
                    <span className="muted">
                      来源：{draft.source} · {formatDateTime(draft.createdAt)}
                    </span>
                  </div>
                  <p className="muted" style={{ lineHeight: 1.6 }}>{draft.summary}</p>
                  <div className="divider" />
                  <div className="section-grid" style={{ gap: '12px' }}>
                    {questionFields.map((item) => (
                      <div key={item.key} className="list-item" style={{ margin: 0 }}>
                        <strong>{item.label}</strong>
                        <span className="muted">
                          {draft.fields[item.key] || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default ScriptGenerationPage;
