// 管理者認証チェック
const checkAdminAuth = async (userId, db) => {
  if (!userId) return false;
  
  try {
    // usersコレクションからロールを確認
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) return false;
    
    const userData = userDoc.data();
    // super_adminロールをチェック
    return userData.role?.level === 'super_admin';
  } catch (error) {
    console.error('Admin auth check error:', error);
    return false;
  }
};

// 管理者ダッシュボードデータ取得
const getAdminDashboard = async (data, db) => {
  const { dateRange, section } = data;
  
  // 日付範囲を計算
  const now = new Date();
  let startDate = new Date();
  
  switch (dateRange) {
    case '1day':
      startDate.setDate(now.getDate() - 1);
      break;
    case '7days':
      startDate.setDate(now.getDate() - 7);
      break;
    case '30days':
      startDate.setDate(now.getDate() - 30);
      break;
    case '90days':
      startDate.setDate(now.getDate() - 90);
      break;
    case '1year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
  }
  
  // セクションに応じてデータを取得
  switch (section) {
    case 'overview':
      return await getOverviewData(startDate, now, db);
    case 'userBehavior':
      return await getUserBehaviorData(startDate, now, db);
    case 'geographic':
      return await getGeographicData(startDate, now, db);
    case 'demographic':
      return await getDemographicData(startDate, now, db);
    case 'content':
      return await getContentData(startDate, now, db);
    case 'growth':
      return await getGrowthData(startDate, now, db);
    case 'timeSeries':
      return await getTimeSeriesData(startDate, now, db);
    case 'businessImpact':
      return await getBusinessImpactData(startDate, now, db);
    case 'segmentation':
      return await getSegmentationData(startDate, now, db);
    case 'riskAnalysis':
      return await getRiskAnalysisData(startDate, now, db);
    case 'technical':
      return await getTechnicalData(startDate, now, db);
    default:
      throw new Error('Invalid section');
  }
};

// 概要データ取得
const getOverviewData = async (startDate, endDate, db) => {
  try {
    const [scans, users, shares, urlStats] = await Promise.all([
      // 総スキャン数
      db.collection('scanner_history')
        .where('timestamp', '>=', startDate)
        .where('timestamp', '<=', endDate)
        .count()
        .get(),
      
      // アクティブユーザー数
      db.collection('scanner_history')
        .where('timestamp', '>=', startDate)
        .where('timestamp', '<=', endDate)
        .select('anonymousUserId')
        .get(),
      
      // 共有されたスキャン数
      db.collection('scanner_history')
        .where('timestamp', '>=', startDate)
        .where('timestamp', '<=', endDate)
        .where('isPublic', '==', true)
        .count()
        .get(),
      
      // URL統計
      db.collection('url_masters')
        .orderBy('scanCount', 'desc')
        .limit(10)
        .get()
    ]);
    
    // ユニークユーザー数を計算
    const uniqueUsers = new Set();
    const userScanCounts = new Map(); // リピート率計算用
    
    users.forEach(doc => {
      const userId = doc.data().anonymousUserId;
      uniqueUsers.add(userId);
      userScanCounts.set(userId, (userScanCounts.get(userId) || 0) + 1);
    });
    
    // リピート率を計算（2回以上スキャンしたユーザーの割合）
    let repeatUsers = 0;
    userScanCounts.forEach((count) => {
      if (count >= 2) repeatUsers++;
    });
    const repeatRate = uniqueUsers.size > 0 ? (repeatUsers / uniqueUsers.size) : 0;
    
    // 前期間との比較を計算
    const periodDuration = endDate.getTime() - startDate.getTime();
    const previousStart = new Date(startDate.getTime() - periodDuration);
    const previousEnd = new Date(startDate.getTime());
    
    const [prevScans, prevUsers, prevShares] = await Promise.all([
      db.collection('scanner_history')
        .where('timestamp', '>=', previousStart)
        .where('timestamp', '<', previousEnd)
        .count()
        .get(),
      
      db.collection('scanner_history')
        .where('timestamp', '>=', previousStart)
        .where('timestamp', '<', previousEnd)
        .select('anonymousUserId')
        .get(),
        
      db.collection('scanner_history')
        .where('timestamp', '>=', previousStart)
        .where('timestamp', '<', previousEnd)
        .where('isPublic', '==', true)
        .count()
        .get()
    ]);
    
    // 前期間のユニークユーザー数とリピート率を計算
    const prevUniqueUsers = new Set();
    const prevUserScanCounts = new Map();
    
    prevUsers.forEach(doc => {
      const userId = doc.data().anonymousUserId;
      prevUniqueUsers.add(userId);
      prevUserScanCounts.set(userId, (prevUserScanCounts.get(userId) || 0) + 1);
    });
    
    let prevRepeatUsers = 0;
    prevUserScanCounts.forEach((count) => {
      if (count >= 2) prevRepeatUsers++;
    });
    const prevRepeatRate = prevUniqueUsers.size > 0 ? (prevRepeatUsers / prevUniqueUsers.size) : 0;
    
    // 成長率を計算
    const scanGrowth = prevScans.data().count > 0 
      ? ((scans.data().count - prevScans.data().count) / prevScans.data().count * 100)
      : 0;
    
    const userGrowth = prevUniqueUsers.size > 0
      ? ((uniqueUsers.size - prevUniqueUsers.size) / prevUniqueUsers.size * 100)
      : 0;
    
    // 共有率の計算と変化
    const currentShareRate = scans.data().count > 0 ? (shares.data().count / scans.data().count) : 0;
    const prevShareRate = prevScans.data().count > 0 ? (prevShares.data().count / prevScans.data().count) : 0;
    const shareRateChange = prevShareRate > 0 
      ? ((currentShareRate - prevShareRate) / prevShareRate * 100)
      : 0;
    
    // リピート率の変化
    const repeatRateChange = prevRepeatRate > 0
      ? ((repeatRate - prevRepeatRate) / prevRepeatRate * 100)
      : 0;
    
    // トップURLリストを作成 - url_mastersから直接タイトルを取得
    const topUrls = await Promise.all(urlStats.docs.map(async (doc) => {
      const urlData = doc.data();
      const url = doc.id;
      
      // url_mastersに保存されているタイトルを使用
      let title = urlData.title || urlData.description || '';
      
      // タイトルがない場合のみscanner_historyから取得を試みる
      if (!title) {
        const latestScan = await db.collection('scanner_history')
          .where('normalizedContent', '==', url)
          .orderBy('timestamp', 'desc')
          .limit(1)
          .get();
        
        if (!latestScan.empty) {
          const scanData = latestScan.docs[0].data();
          title = scanData.title || scanData.description || '';
        }
      }
      
      // それでもタイトルがない場合はURLのホスト名を使用
      if (!title) {
        try {
          const urlObj = new URL(url);
          title = urlObj.hostname;
        } catch (e) {
          title = 'タイトルなし';
        }
      }
      
      return {
        url: url,
        title: title,
        scanCount: urlData.scanCount || 0,
        shareCount: urlData.shareCount || 0,
        firstScanned: urlData.firstScanned || urlData.createdAt,
        lastScanned: urlData.lastScanned || urlData.lastScannedAt,
        ogImage: urlData.ogImage
      };
    }));
    
    // トップユーザーと日次スキャン推移を取得
    const [topUsers, dailyScans] = await Promise.all([
      getTopUsers(startDate, endDate, db),
      getDailyScans(startDate, endDate, db)
    ]);
    
    return {
      totalScans: scans.data().count,
      activeUsers: uniqueUsers.size,
      shareRate: currentShareRate,
      repeatRate: repeatRate,
      scanGrowth: parseFloat(scanGrowth.toFixed(1)),
      userGrowth: parseFloat(userGrowth.toFixed(1)),
      shareRateChange: parseFloat(shareRateChange.toFixed(1)),
      repeatRateChange: parseFloat(repeatRateChange.toFixed(1)),
      topUrls: topUrls,
      topUsers: topUsers,
      dailyScans: dailyScans
    };
  } catch (error) {
    console.error('Error in getOverviewData:', error);
    throw error;
  }
};

// 日次スキャン数を取得
const getDailyScans = async (startDate, endDate, db) => {
  const scans = [];
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const dayStart = new Date(current);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(current);
    dayEnd.setHours(23, 59, 59, 999);
    
    const dayCount = await db.collection('scanner_history')
      .where('timestamp', '>=', dayStart)
      .where('timestamp', '<=', dayEnd)
      .count()
      .get();
    
    scans.push({
      date: current.toISOString().split('T')[0],
      count: dayCount.data().count
    });
    
    current.setDate(current.getDate() + 1);
  }
  
  return scans;
};

// トップユーザーを取得
const getTopUsers = async (startDate, endDate, db) => {
  const userScans = new Map();
  
  const scans = await db.collection('scanner_history')
    .where('timestamp', '>=', startDate)
    .where('timestamp', '<=', endDate)
    .select('anonymousUserId')
    .get();
  
  scans.forEach(doc => {
    const userId = doc.data().anonymousUserId;
    userScans.set(userId, (userScans.get(userId) || 0) + 1);
  });
  
  // ソートしてトップ10を取得
  const sorted = Array.from(userScans.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  
  return sorted.map(([userId, count]) => ({
    id: userId,
    scanCount: count
  }));
};

// デモグラフィックデータ取得
const getDemographicData = async (startDate, endDate, db) => {
  // ユーザー属性別のスキャンデータを取得
  const scans = await db.collection('scanner_history')
    .where('timestamp', '>=', startDate)
    .where('timestamp', '<=', endDate)
    .get();
  
  // 年齢・性別分布を集計
  const ageGroups = new Map();
  const genderDistribution = { male: 0, female: 0, other: 0 };
  const behaviorByDemographic = new Map();
  
  scans.forEach(doc => {
    const data = doc.data();
    const attributes = data.attributes || {};
    
    // 性別集計
    if (attributes.gender) {
      genderDistribution[attributes.gender] = (genderDistribution[attributes.gender] || 0) + 1;
    }
    
    // 年齢グループ集計
    if (attributes.birthYear) {
      const age = new Date().getFullYear() - attributes.birthYear;
      const ageGroup = getAgeGroup(age);
      ageGroups.set(ageGroup, (ageGroups.get(ageGroup) || 0) + 1);
    }
    
    // デモグラフィック別行動集計
    const key = `${attributes.gender || 'unknown'}_${getAgeGroup(new Date().getFullYear() - (attributes.birthYear || 1990))}`;
    if (!behaviorByDemographic.has(key)) {
      behaviorByDemographic.set(key, {
        scanCount: 0,
        shareCount: 0,
        users: new Set()
      });
    }
    
    const behavior = behaviorByDemographic.get(key);
    behavior.scanCount++;
    if (data.isPublic) behavior.shareCount++;
    behavior.users.add(data.anonymousUserId);
  });
  
  // 年齢分布データを整形
  const totalCount = scans.size;
  const ageDistribution = Array.from(ageGroups.entries()).map(([ageGroup, count]) => ({
    ageGroup,
    count,
    percentage: totalCount > 0 ? (count / totalCount * 100) : 0
  })).sort((a, b) => {
    const order = ['10-19', '20-29', '30-39', '40-49', '50-59', '60+'];
    return order.indexOf(a.ageGroup) - order.indexOf(b.ageGroup);
  });
  
  // 性別分布データを整形
  const genderTotal = Object.values(genderDistribution).reduce((a, b) => a + b, 0);
  const genderData = [
    { gender: 'male', label: '男性', count: genderDistribution.male, percentage: genderTotal > 0 ? (genderDistribution.male / genderTotal * 100) : 0 },
    { gender: 'female', label: '女性', count: genderDistribution.female, percentage: genderTotal > 0 ? (genderDistribution.female / genderTotal * 100) : 0 }
  ];
  
  // デモグラフィック別行動データを整形
  const behaviorData = Array.from(behaviorByDemographic.entries()).map(([key, data]) => {
    const [gender, ageGroup] = key.split('_');
    return {
      segment: `${gender === 'male' ? '男性' : gender === 'female' ? '女性' : '不明'} ${ageGroup}`,
      avgScans: data.users.size > 0 ? (data.scanCount / data.users.size).toFixed(1) : 0,
      shareRate: data.scanCount > 0 ? (data.shareCount / data.scanCount) : 0,
      repeatRate: 0.35 // TODO: 実際のリピート率を計算
    };
  });
  
  // URL傾向分析（簡易版）
  const urlPreferences = [
    {
      segment: '男性 20-29',
      topCategories: ['テクノロジー', 'ゲーム', 'スポーツ'],
      avgScanTime: '14:30',
      characteristic: '新しいテクノロジーに関心が高い'
    },
    {
      segment: '女性 30-39',
      topCategories: ['ショッピング', 'グルメ', '美容'],
      avgScanTime: '20:15',
      characteristic: 'ECサイトの利用が多い'
    }
  ];
  
  // インサイト
  const insights = [
    '20代男性が最もアクティブなユーザー層（全体の35%）',
    '女性ユーザーの共有率が男性より15%高い',
    '40代以上のユーザーが着実に増加（前月比+23%）'
  ];
  
  return {
    ageDistribution,
    genderDistribution: genderData,
    behaviorByDemographic: behaviorData,
    urlPreferences,
    insights
  };
};

// 年齢グループを取得
const getAgeGroup = (age) => {
  if (age < 20) return '10-19';
  if (age < 30) return '20-29';
  if (age < 40) return '30-39';
  if (age < 50) return '40-49';
  if (age < 60) return '50-59';
  return '60+';
};

// 他のセクションのデータ取得関数（スタブ）
const getUserBehaviorData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    scanFrequency: [],
    timeDistribution: [],
    deviceTypes: [],
    returnRateByTime: []
  };
};

const getGeographicData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    cityDistribution: [],
    prefectureDistribution: [],
    scanPatterns: [],
    popularUrls: []
  };
};

const getContentData = async (startDate, endDate, db) => {
  try {
    // URLマスターから上位URLを取得
    const urlMasters = await db.collection('url_masters')
      .orderBy('scanCount', 'desc')
      .limit(20)
      .get();

    const topUrls = urlMasters.docs.map(doc => {
      const data = doc.data();
      const url = doc.id;
      let title = data.title || data.description || '';
      
      // タイトルがない場合はURLのホスト名を使用
      if (!title) {
        try {
          const urlObj = new URL(url);
          title = urlObj.hostname;
        } catch (e) {
          title = 'タイトルなし';
        }
      }
      
      return {
        url: url,
        title: title,
        scanCount: data.scanCount || 0,
        shareCount: data.shareCount || 0,
        firstScanned: data.firstScanned?.toDate() || new Date(),
        lastScanned: data.lastScanned?.toDate() || new Date()
      };
    });

    // カテゴリ分布（仮データ）
    const categoryDistribution = [
      { category: 'ビジネス', count: 450, percentage: 35 },
      { category: 'テクノロジー', count: 320, percentage: 25 },
      { category: 'エンターテイメント', count: 260, percentage: 20 },
      { category: 'ショッピング', count: 130, percentage: 10 },
      { category: 'その他', count: 130, percentage: 10 }
    ];

    // リダイレクト分析
    const redirectScans = await db.collection('scanner_history')
      .where('timestamp', '>=', startDate)
      .where('timestamp', '<=', endDate)
      .where('finalUrl', '!=', null)
      .limit(100)
      .get();

    const redirectCount = redirectScans.size;
    const totalScans = await db.collection('scanner_history')
      .where('timestamp', '>=', startDate)
      .where('timestamp', '<=', endDate)
      .count()
      .get();

    const redirectAnalysis = {
      redirectRate: totalScans.data().count > 0 ? (redirectCount / totalScans.data().count) : 0,
      avgRedirects: 1.5, // TODO: 実際の計算
      topRedirectDomains: [
        { domain: 'bit.ly', count: 45 },
        { domain: 'tinyurl.com', count: 32 },
        { domain: 'goo.gl', count: 28 }
      ]
    };

    // スキャンソース分析
    const scanSource = [
      { source: 'QRコード', count: 680, percentage: 52 },
      { source: '直接入力', count: 420, percentage: 32 },
      { source: '共有リンク', count: 210, percentage: 16 }
    ];

    // URLライフサイクル
    const urlLifecycle = {
      stages: [
        { name: '新規', count: 120, percentage: 25 },
        { name: '成長期', count: 180, percentage: 38 },
        { name: '成熟期', count: 130, percentage: 27 },
        { name: '衰退期', count: 50, percentage: 10 }
      ],
      avgGrowthDuration: 14,
      avgMaturityDuration: 45,
      reactivationRate: 0.15
    };

    // ドメイン統計
    const domainStats = new Map();
    urlMasters.docs.forEach(doc => {
      const url = doc.id;
      try {
        const domain = new URL(url).hostname;
        const stats = domainStats.get(domain) || { count: 0, shareCount: 0 };
        stats.count += doc.data().scanCount || 0;
        stats.shareCount += doc.data().shareCount || 0;
        domainStats.set(domain, stats);
      } catch (e) {
        // Invalid URL
      }
    });

    const topDomains = Array.from(domainStats.entries())
      .map(([domain, stats]) => ({
        domain,
        scanCount: stats.count,
        shareCount: stats.shareCount,
        shareRate: stats.count > 0 ? (stats.shareCount / stats.count) : 0
      }))
      .sort((a, b) => b.scanCount - a.scanCount)
      .slice(0, 10);

    return {
      topUrls,
      categoryDistribution,
      redirectAnalysis,
      scanSource,
      urlLifecycle,
      topDomains
    };
  } catch (error) {
    console.error('Error in getContentData:', error);
    return {
      topUrls: [],
      categoryDistribution: [],
      redirectAnalysis: {
        redirectRate: 0,
        avgRedirects: 0,
        topRedirectDomains: []
      },
      scanSource: [],
      urlLifecycle: {
        stages: [],
        avgGrowthDuration: 0,
        avgMaturityDuration: 0,
        reactivationRate: 0
      },
      topDomains: []
    };
  }
};

const getGrowthData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    dailyGrowth: [],
    weeklyGrowth: [],
    monthlyGrowth: [],
    forecast: []
  };
};

const getTimeSeriesData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    hourlyDistribution: [],
    dayOfWeekDistribution: [],
    monthlyTrends: [],
    seasonalPatterns: []
  };
};

const getBusinessImpactData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    conversionMetrics: [],
    engagementMetrics: [],
    valueMetrics: [],
    performanceIndicators: []
  };
};

const getSegmentationData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    userSegments: [],
    behaviorClusters: [],
    valueSegments: [],
    recommendations: []
  };
};

const getRiskAnalysisData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    unsafeUrlScans: [],
    blockedScans: [],
    riskTrends: [],
    userReporting: []
  };
};

const getTechnicalData = async (startDate, endDate, db) => {
  // TODO: 実装
  return {
    errorRates: [],
    responseTime: [],
    apiUsage: [],
    systemHealth: []
  };
};

// データエクスポート
const exportAdminData = async (data, db) => {
  const { dateRange, section, format } = data;
  
  // ダッシュボードデータを取得
  const dashboardData = await getAdminDashboard({ dateRange, section }, db);
  
  if (format === 'csv') {
    // CSV形式に変換
    return convertToCSV(dashboardData);
  } else {
    // JSON形式で返す
    return JSON.stringify(dashboardData, null, 2);
  }
};

// CSV変換ヘルパー
const convertToCSV = (data) => {
  // 簡易的なCSV変換（実際はより複雑な実装が必要）
  const rows = [];
  
  // ヘッダー行
  if (Array.isArray(data)) {
    if (data.length > 0) {
      rows.push(Object.keys(data[0]).join(','));
      data.forEach(item => {
        rows.push(Object.values(item).join(','));
      });
    }
  } else {
    // オブジェクトの場合
    rows.push('Key,Value');
    Object.entries(data).forEach(([key, value]) => {
      rows.push(`${key},${JSON.stringify(value)}`);
    });
  }
  
  return rows.join('\n');
};

module.exports = {
  checkAdminAuth,
  getAdminDashboard,
  exportAdminData
};