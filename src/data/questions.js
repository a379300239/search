export const QUESTION_FIELDS = [
  { key: 'product', label: '我的产品是什么？' },
  { key: 'problem', label: '我的产品能解决什么问题？' },
  { key: 'customer', label: '我的客户是谁？' },
  {
    key: 'scenario',
    label: '他们在哪些具体场景下会有哪些实际痛点问题？',
  },
  {
    key: 'differentiation',
    label: '客户为什么要选择我？（我与同行的差异化）',
  },
  {
    key: 'solution',
    label: '我具体能怎么帮他解决？（服务流程或产品功效）',
  },
  { key: 'result', label: '他能收获什么结果？' },
];

export const QUESTION_LABEL_MAP = QUESTION_FIELDS.reduce((acc, item) => {
  acc[item.key] = item.label;
  return acc;
}, {});

export const QUESTION_HEADER_MAP = QUESTION_FIELDS.reduce((acc, item) => {
  acc[item.label] = item.key;
  return acc;
}, {});
