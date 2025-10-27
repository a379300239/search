let counter = 0;

export const uid = (prefix = 'id') => {
  counter += 1;
  const random = Math.random().toString(16).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}-${counter}`;
};
