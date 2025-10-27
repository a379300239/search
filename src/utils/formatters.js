export const formatDate = (input) => {
  if (!input) return '--';
  const date = input instanceof Date ? input : new Date(input);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const formatDateTime = (input) => {
  if (!input) return '--';
  const date = input instanceof Date ? input : new Date(input);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDuration = (seconds) => {
  if (!seconds && seconds !== 0) return '--';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes === 0) return `${secs}秒`;
  if (secs === 0) return `${minutes}分钟`;
  return `${minutes}分${secs}秒`;
};

export const formatCurrency = (amount) => `¥${Number(amount || 0).toFixed(2)}`;
