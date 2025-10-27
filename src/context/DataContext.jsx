import { createContext, useContext, useMemo, useState } from 'react';
import { uid } from '../utils/id.js';
import { QUESTION_FIELDS, QUESTION_HEADER_MAP } from '../data/questions.js';

const today = () => new Date().toISOString();

const MAIN_USER_ID = 'user-0001';

const initialDigitalHumans = [
  {
    id: 'dh-default-1',
    name: '凌雪',
    description: '专业播报型数字人，适用于资讯发布与政策宣导。',
    avatar:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=320&q=80',
    voiceProfile: '女声·标准普通话',
    voiceSource: '系统声音库',
    tags: ['默认', '专业', '亲和'],
    isDefault: true,
    createdAt: '2024-07-18T09:02:00.000Z',
  },
  {
    id: 'dh-default-2',
    name: '陈泽',
    description: '成熟沉稳的男声主持风格，突出理性与信任感。',
    avatar:
      'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=320&q=80',
    voiceProfile: '男声·磁性低音',
    voiceSource: '系统声音库',
    tags: ['默认', '权威', '可信'],
    isDefault: true,
    createdAt: '2024-06-02T06:12:00.000Z',
  },
  {
    id: 'dh-default-3',
    name: '艾琳',
    description: '活力年轻的介绍型数字人，适用于产品种草与活动推广。',
    avatar:
      'https://images.unsplash.com/photo-1542596594-649edbc13630?auto=format&fit=crop&w=320&q=80',
    voiceProfile: '女声·青春活力',
    voiceSource: '系统声音库',
    tags: ['默认', '活力', '亲和'],
    isDefault: true,
    createdAt: '2024-05-11T11:20:00.000Z',
  },
  {
    id: 'dh-custom-1',
    name: '海潜专家林舟',
    description: '潜水救援专家视角，强调应急响应与安全保障。',
    avatar:
      'https://images.unsplash.com/photo-1521165944200-0226c4b04a43?auto=format&fit=crop&w=320&q=80',
    voiceProfile: '自定义音色·沉稳男声',
    voiceSource: '自定义音频上传',
    tags: ['救援', '行业专家'],
    isDefault: false,
    createdAt: '2024-08-30T10:22:00.000Z',
  },
];

const membershipPackagesSeed = [
  {
    id: 'basic',
    name: '基础会员',
    durationMonths: 1,
    price: 29,
    giftPoints: 100,
    benefits: ['解锁积分购买权限', '每月赠送 100 积分'],
  },
  {
    id: 'pro',
    name: '进阶会员',
    durationMonths: 3,
    price: 79,
    giftPoints: 200,
    benefits: ['解锁积分购买权限', '每月赠送 200 积分'],
  },
  {
    id: 'premium',
    name: '高级会员',
    durationMonths: 12,
    price: 259,
    giftPoints: 300,
    benefits: ['解锁积分购买权限', '每月赠送 300 积分'],
  },
];

const initialSystemConfig = {
  pointsEarning: {
    membershipGift: {
      basic: 100,
      pro: 200,
      premium: 300,
    },
  },
  pointsConsumption: {
    scriptGeneration: {
      description: '脚本生成：1 积分可兑换 10 次生成额度',
      points: 1,
      usageQuota: 10,
    },
    digitalHumanPerTenSeconds: 5,
    mixUploadPerVideo: 2,
    mixAiPerMinute: 20,
    customVoice: 30,
  },
  pointsExchangeRate: 10,
  videoLimits: {
    aiMixDurationRange: [15, 180],
    uploadFormats: ['MP4', 'MOV', 'AVI'],
    uploadMaxSizeMB: 200,
  },
};

const initialScriptDrafts = [
  {
    id: 'draft-sample-1',
    title: '深水救援·快速响应标准流程',
    source: '系统示例',
    createdAt: '2024-09-12T08:30:00.000Z',
    fields: {
      product: '全国潜水员联盟 7×24 小时紧急响应服务',
      problem: '落水物品及水下工程停滞带来的巨大损失与安全隐患',
      customer: '大型工程承包商、码头及港口运营方、城市应急管理部门',
      scenario:
        '夜间或恶劣天气下的突发落水事故，施工区域水下障碍清理，水库/水坝巡检',
      differentiation:
        '百人专业潜水队，2 小时内抵达现场；多套声呐+水下机器人设备，在极端环境仍可作业',
      solution:
        '应急响应专员 10 分钟内回电确认；根据任务类型匹配潜水员和装备；抵达后同步直播画面供甲方决策',
      result:
        '平均 3 小时内找回贵重资产，72 小时内恢复水下作业；同时形成标准报告帮助复盘与防范',
    },
    summary:
      '【产品定位】全国潜水员联盟 7×24 小时紧急响应服务，针对落水物品找回与工程停滞问题，服务对象包含大型工程承包商、码头及港口运营方、城市应急管理部门。在夜间或恶劣天气下的突发落水事故、施工区域水下障碍清理、水库/水坝巡检等场景，客户面临高损失、高风险、信息不透明的痛点。我们的优势在于百人专业潜水队、2 小时内抵达现场、配备声呐与水下机器人保障极端环境作业。我们会由应急响应专员 10 分钟内回电确认，匹配潜水员与装备并同步现场画面。最终帮助客户于平均 3 小时内找回贵重资产、72 小时内恢复水下作业，并输出标准报告。',
  },
];

const initialUser = {
  id: MAIN_USER_ID,
  name: '水下救援官',
  status: 'active',
  points: 860,
  membership: {
    level: '进阶会员',
    expiry: '2025-01-15T00:00:00.000Z',
    lastRenewedAt: '2024-09-15T00:00:00.000Z',
    lastNameChangeAt: null,
  },
  permissions: {
    canPurchasePoints: true,
  },
};

const initialGeneratedVideos = [
  {
    id: 'video-sample-1',
    title: '水下作业事故紧急响应',
    type: '纯数字人',
    subtype: '默认数字人·凌雪',
    duration: 75,
    createdAt: '2024-09-26T09:15:00.000Z',
    costPoints: 40,
    metadata: {
      humanId: 'dh-default-1',
      scriptId: 'draft-sample-1',
      notes: '用于宣传全国救援调度平台快速响应能力',
    },
  },
];

const initialMembershipRecords = [
  {
    id: 'membership-202409',
    packageId: 'pro',
    packageName: '进阶会员',
    price: 79,
    purchasedAt: '2024-09-15T08:00:00.000Z',
    expiry: '2025-01-15T00:00:00.000Z',
    giftPoints: 200,
  },
];

const initialPointPurchases = [
  {
    id: 'points-202408',
    amountYuan: 199,
    points: 1990,
    createdAt: '2024-08-02T10:20:00.000Z',
  },
];

const initialPointsHistory = [
  {
    id: 'ph-1',
    type: '消耗',
    reason: '纯数字人视频生成（凌雪 · 75 秒）',
    amount: 40,
    balanceAfter: 860,
    timestamp: '2024-09-26T09:16:00.000Z',
  },
  {
    id: 'ph-2',
    type: '消耗',
    reason: '脚本批量生成额度抵扣',
    amount: 5,
    balanceAfter: 900,
    timestamp: '2024-09-20T11:20:00.000Z',
  },
  {
    id: 'ph-3',
    type: '获取',
    reason: '会员赠送积分（进阶会员）',
    amount: 200,
    balanceAfter: 905,
    timestamp: '2024-09-15T08:01:00.000Z',
  },
  {
    id: 'ph-4',
    type: '获取',
    reason: '积分购买（¥199）',
    amount: 1990,
    balanceAfter: 705,
    timestamp: '2024-08-02T10:21:00.000Z',
  },
];

const initialAdminUsers = [
  {
    id: MAIN_USER_ID,
    name: '水下救援官',
    membershipType: '进阶会员',
    membershipExpiry: '2025-01-15T00:00:00.000Z',
    registeredAt: '2023-12-11T00:00:00.000Z',
    points: 860,
    status: 'active',
    frozen: false,
  },
  {
    id: 'user-0002',
    name: '深蓝工程局',
    membershipType: '高级会员',
    membershipExpiry: '2025-06-01T00:00:00.000Z',
    registeredAt: '2024-01-08T00:00:00.000Z',
    points: 1320,
    status: 'active',
    frozen: false,
  },
  {
    id: 'user-0003',
    name: '沿海城市应急中心',
    membershipType: '基础会员',
    membershipExpiry: '2024-11-20T00:00:00.000Z',
    registeredAt: '2024-03-19T00:00:00.000Z',
    points: 210,
    status: 'warning',
    frozen: false,
  },
  {
    id: 'user-0004',
    name: '港区打捞队',
    membershipType: '非会员',
    membershipExpiry: null,
    registeredAt: '2024-05-02T00:00:00.000Z',
    points: 40,
    status: 'frozen',
    frozen: true,
  },
];

const DataContext = createContext(null);

const buildScriptContent = (fields) => {
  const parts = [
    fields.product
      ? `【产品定位】${fields.product}。`
      : '【产品定位】请补充产品介绍。',
    fields.problem && fields.customer
      ? `我们专注解决「${fields.problem}」，面向「${fields.customer}」。`
      : '',
    fields.scenario
      ? `在${fields.scenario}的场景下，客户普遍面临高风险与高成本的痛点。`
      : '',
    fields.differentiation
      ? `选择我们，因为${fields.differentiation}。`
      : '',
    fields.solution
      ? `我们将通过 ${fields.solution} 来执行落地，确保流程高效透明。`
      : '',
    fields.result
      ? `最终为客户带来 ${fields.result}。`
      : '',
  ];

  return parts.filter(Boolean).join(' ');
};

export const DataProvider = ({ children }) => {
  const [user, setUser] = useState(initialUser);
  const [scriptDrafts, setScriptDrafts] = useState(initialScriptDrafts);
  const [generatedVideos, setGeneratedVideos] = useState(initialGeneratedVideos);
  const [digitalHumans, setDigitalHumans] = useState(initialDigitalHumans);
  const [pointsHistory, setPointsHistory] = useState(initialPointsHistory);
  const [membershipPackages, setMembershipPackages] = useState(membershipPackagesSeed);
  const [systemConfig, setSystemConfig] = useState(initialSystemConfig);
  const [membershipRecords, setMembershipRecords] = useState(initialMembershipRecords);
  const [pointPurchases, setPointPurchases] = useState(initialPointPurchases);
  const [adminUsers, setAdminUsers] = useState(initialAdminUsers);

  const updateMainUser = (updater) => {
    setUser((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return next;
    });
  };

  const syncAdminUser = (updates) => {
    setAdminUsers((prev) =>
      prev.map((item) => (item.id === MAIN_USER_ID ? { ...item, ...updates } : item))
    );
  };

  const updateUserPoints = (points) => {
    updateMainUser((prev) => ({ ...prev, points }));
    syncAdminUser({ points });
  };

  const addPoints = (amount, reason, meta = {}) => {
    if (!amount || amount <= 0) {
      return { success: false, message: '积分数量需大于 0' };
    }
    const newBalance = user.points + amount;
    const entry = {
      id: uid('points'),
      type: '获取',
      reason,
      amount,
      balanceAfter: newBalance,
      timestamp: today(),
      meta,
    };
    setPointsHistory((prev) => [entry, ...prev]);
    updateUserPoints(newBalance);
    return { success: true, balance: newBalance };
  };

  const consumePoints = (amount, reason, meta = {}) => {
    if (!amount || amount <= 0) {
      return { success: true, balance: user.points };
    }
    if (user.points < amount) {
      return { success: false, message: '可用积分不足，请先充值或升级会员。' };
    }
    const newBalance = user.points - amount;
    const entry = {
      id: uid('points'),
      type: '消耗',
      reason,
      amount,
      balanceAfter: newBalance,
      timestamp: today(),
      meta,
    };
    setPointsHistory((prev) => [entry, ...prev]);
    updateUserPoints(newBalance);
    return { success: true, balance: newBalance };
  };

  const addScriptDraft = (fields, source = '手动录入') => {
    const draft = {
      id: uid('draft'),
      title: fields.product || '未命名脚本草稿',
      source,
      createdAt: today(),
      fields,
      summary: buildScriptContent(fields),
    };
    setScriptDrafts((prev) => [draft, ...prev]);
    return draft;
  };

  const addScriptDraftsBulk = (rows) => {
    const drafts = rows
      .map((fields) => ({
        id: uid('draft'),
        title: fields.product || '未命名脚本草稿',
        source: 'Excel 导入',
        createdAt: today(),
        fields,
        summary: buildScriptContent(fields),
      }))
      .filter((draft) => QUESTION_FIELDS.some((field) => draft.fields[field.key]));
    if (drafts.length > 0) {
      setScriptDrafts((prev) => [...drafts, ...prev]);
    }
    return drafts;
  };

  const registerVideo = (videoPayload, pointsCost, recordLabel) => {
    const cost = Number(pointsCost || 0);
    if (cost < 0) {
      return { success: false, message: '积分消耗不可为负数' };
    }
    if (cost > 0) {
      const deduction = consumePoints(cost, recordLabel, {
        videoType: videoPayload.type,
      });
      if (!deduction.success) {
        return deduction;
      }
    }
    const record = {
      id: uid('video'),
      createdAt: today(),
      ...videoPayload,
      costPoints: cost,
    };
    setGeneratedVideos((prev) => [record, ...prev]);
    return { success: true, record };
  };

  const addDigitalHuman = (payload) => {
    const record = {
      id: uid('dh'),
      createdAt: today(),
      isDefault: false,
      ...payload,
    };
    setDigitalHumans((prev) => [record, ...prev]);
    return record;
  };

  const updateDigitalHuman = (id, updates) => {
    setDigitalHumans((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeDigitalHumans = (ids = []) => {
    setDigitalHumans((prev) => prev.filter((item) => !ids.includes(item.id) || item.isDefault));
  };

  const toggleDigitalHumanDefault = (id, value) => {
    setDigitalHumans((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isDefault: value,
              tags: value ? Array.from(new Set([...(item.tags || []), '默认'])) : item.tags?.filter((tag) => tag !== '默认') || [],
            }
          : item
      )
    );
  };

  const purchaseMembership = (packageId) => {
    const pkg = membershipPackages.find((item) => item.id === packageId);
    if (!pkg) {
      return { success: false, message: '未找到对应的会员套餐' };
    }
    const now = new Date();
    const currentExpiry = user.membership?.expiry ? new Date(user.membership.expiry) : null;
    const baseDate = currentExpiry && currentExpiry > now ? currentExpiry : now;
    const newExpiry = new Date(baseDate);
    newExpiry.setMonth(newExpiry.getMonth() + pkg.durationMonths);

    const newMembership = {
      level: pkg.name,
      expiry: newExpiry.toISOString(),
      lastRenewedAt: now.toISOString(),
      lastNameChangeAt: user.membership?.lastNameChangeAt || null,
    };

    updateMainUser((prev) => ({
      ...prev,
      membership: newMembership,
      permissions: {
        ...prev.permissions,
        canPurchasePoints: true,
      },
    }));

    syncAdminUser({
      membershipType: pkg.name,
      membershipExpiry: newMembership.expiry,
    });

    setMembershipRecords((prev) => [
      {
        id: uid('membership'),
        packageId: pkg.id,
        packageName: pkg.name,
        price: pkg.price,
        purchasedAt: now.toISOString(),
        expiry: newMembership.expiry,
        giftPoints: pkg.giftPoints,
      },
      ...prev,
    ]);

    if (pkg.giftPoints > 0) {
      addPoints(pkg.giftPoints, `会员赠送积分（${pkg.name}）`, { packageId: pkg.id });
    }

    return { success: true, membership: newMembership };
  };

  const purchasePoints = (amountYuan) => {
    const yuan = Number(amountYuan || 0);
    if (!yuan || yuan <= 0) {
      return { success: false, message: '请输入正确的金额' };
    }
    if (!user.permissions?.canPurchasePoints) {
      return { success: false, message: '请先开通会员解锁积分购买权限' };
    }
    const ratio = Number(systemConfig.pointsExchangeRate || 10);
    const points = Math.round(yuan * ratio);
    setPointPurchases((prev) => [
      {
        id: uid('points-order'),
        amountYuan: yuan,
        points,
        createdAt: today(),
      },
      ...prev,
    ]);
    addPoints(points, `积分购买（¥${yuan}）`, { amountYuan: yuan });
    return { success: true, points };
  };

  const updateSystemConfig = (updates) => {
    setSystemConfig((prev) => ({ ...prev, ...updates }));
  };

  const updateMembershipPackages = (nextPackages) => {
    setMembershipPackages(nextPackages);
  };

  const adjustPointsForUser = (userId, delta, remark) => {
    const amount = Number(delta || 0);
    if (!amount) return { success: false, message: '请输入正确的积分变更数值' };

    if (userId === MAIN_USER_ID) {
      if (amount > 0) {
        return addPoints(amount, `后台积分调整${remark ? `：${remark}` : ''}`, { adjustedBy: 'admin' });
      }
      const deduction = Math.abs(amount);
      const result = consumePoints(deduction, `后台积分扣减${remark ? `：${remark}` : ''}`, {
        adjustedBy: 'admin',
      });
      if (!result.success) {
        return result;
      }
      return result;
    }

    setAdminUsers((prev) =>
      prev.map((item) =>
        item.id === userId
          ? {
              ...item,
              points: Math.max(0, item.points + amount),
            }
          : item
      )
    );

    return { success: true };
  };

  const toggleUserFreeze = (userId) => {
    setAdminUsers((prev) =>
      prev.map((item) =>
        item.id === userId
          ? {
              ...item,
              frozen: !item.frozen,
              status: !item.frozen ? 'frozen' : 'active',
            }
          : item
      )
    );
  };

  const updateUserName = (nextName) => {
    if (!nextName) {
      return { success: false, message: '用户名不能为空' };
    }
    const now = new Date();
    const lastChange = user.membership?.lastNameChangeAt
      ? new Date(user.membership.lastNameChangeAt)
      : null;
    if (lastChange) {
      const diff = now.getTime() - lastChange.getTime();
      const canChange = diff >= 30 * 24 * 60 * 60 * 1000;
      if (!canChange) {
        return { success: false, message: '用户名每月仅可修改 1 次' };
      }
    }

    updateMainUser((prev) => ({
      ...prev,
      name: nextName,
      membership: {
        ...prev.membership,
        lastNameChangeAt: now.toISOString(),
      },
    }));
    syncAdminUser({ name: nextName });
    return { success: true };
  };

  const contextValue = useMemo(
    () => ({
      user,
      scriptDrafts,
      generatedVideos,
      digitalHumans,
      pointsHistory,
      membershipPackages,
      systemConfig,
      membershipRecords,
      pointPurchases,
      adminUsers,
      helpers: {
        addScriptDraft,
        addScriptDraftsBulk,
        registerVideo,
        addDigitalHuman,
        updateDigitalHuman,
        removeDigitalHumans,
        toggleDigitalHumanDefault,
        purchaseMembership,
        purchasePoints,
        updateSystemConfig,
        updateMembershipPackages,
        adjustPointsForUser,
        toggleUserFreeze,
        updateUserName,
        addPoints,
        consumePoints,
      },
      constants: {
        questionFields: QUESTION_FIELDS,
        headerMap: QUESTION_HEADER_MAP,
      },
    }),
    [
      user,
      scriptDrafts,
      generatedVideos,
      digitalHumans,
      pointsHistory,
      membershipPackages,
      systemConfig,
      membershipRecords,
      pointPurchases,
      adminUsers,
    ]
  );

  return <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>;
};

export const useDataContext = () => {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useDataContext must be used within DataProvider');
  }
  return ctx;
};
