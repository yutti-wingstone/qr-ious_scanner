const { onCall, onRequest } = require('firebase-functions/v2/https');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');
const crypto = require('crypto');
const { checkAdminAuth, getAdminDashboard, exportAdminData } = require('./adminFunctions');

// Secret Manager で管理される API キー
const GOOGLE_SAFEBROWSING_API_KEY = defineSecret('GOOGLE_SAFEBROWSING_API_KEY');

admin.initializeApp();
const db = admin.firestore();

// スキャン関連の統合エンドポイント（minInstancesを活用）
exports.scannerAPI = onCall({
  region: 'asia-northeast1',
  cors: true,
  minInstances: 1,  // 最小インスタンスを1に設定（コールドスタート回避）
  maxInstances: 10,
  memory: '512MB',
  secrets: [GOOGLE_SAFEBROWSING_API_KEY], // Secret Manager のシークレットを使用
  enforceAppCheck: true, // App Checkを強制（本番環境で有効化）
}, async (request) => {
  const { action, data } = request.data;
  
  if (!action) {
    throw new Error('Action is required');
  }
  
  // アクションに応じて処理を分岐
  switch (action) {
    case 'getURLInfo':
      return await handleGetURLInfo(data);
    
    case 'recordScan':
      return await handleRecordScan(data, request);
    
    case 'getScanHistory':
      return await handleGetScanHistory(data);
    
    case 'getSharedScans':
      return await handleGetSharedScans(data);
    
    case 'shareScan':
      return await handleShareScan(data);
    
    case 'updateUserAttributes':
      return await handleUpdateUserAttributes(data);
    
    case 'getURLStats':
      return await handleGetURLStats(data);
    
    case 'getUserStatistics':
      return await handleGetUserStatistics(data);
    
    case 'getGlobalStatistics':
      return await handleGetGlobalStatistics(data);
    
    case 'getUserRankings':
      return await handleGetUserRankings(data);
    
    case 'checkUrlShared':
      return await handleCheckUrlShared(data);
    
    case 'updateDocumentInfo':
      return await handleUpdateDocumentInfo(data);
    
    case 'deleteHistory':
      return await handleDeleteHistory(data);
    
    case 'deleteAllHistory':
      return await handleDeleteAllHistory(data);
    
    case 'getUrlStatistics':
      return await handleGetUrlStatistics(data);
    
    case 'checkAdminAuth':
      return await handleCheckAdminAuth(data, request);
    
    case 'getAdminDashboard':
      return await handleGetAdminDashboard(data, request);
    
    case 'exportAdminData':
      return await handleExportAdminData(data, request);
    
    default:
      throw new Error(`Unknown action: ${action}`);
  }
});

// URLの情報を取得（既存のgetURLInfo相当）
async function handleGetURLInfo(data) {
  const { url } = data;
  
  if (!url) {
    throw new Error('URL is required');
  }
  
  try {
    // 並行処理: URLメタデータ取得と初期URLのSafe Browsingチェック
    const [metadataResult, initialSafetyResult] = await Promise.all([
      fetchUrlMetadata(url),
      checkUrlSafety(url)
    ]);
    
    // リダイレクトが発生した場合、最終URLもチェック
    let finalSafetyResult = initialSafetyResult;
    if (metadataResult.redirected && metadataResult.finalUrl && metadataResult.finalUrl !== url) {
      console.log('Checking safety for redirected URL:', metadataResult.finalUrl);
      finalSafetyResult = await checkUrlSafety(metadataResult.finalUrl);
    }
    
    // 初期URLか最終URLのいずれかが危険な場合、危険と判定
    const combinedSafety = {
      safe: initialSafetyResult.safe && finalSafetyResult.safe,
      threats: [...(initialSafetyResult.threats || []), ...(finalSafetyResult.threats || [])],
      message: initialSafetyResult.message || finalSafetyResult.message,
      initialUrlSafe: initialSafetyResult.safe,
      finalUrlSafe: finalSafetyResult.safe,
      cached: initialSafetyResult.cached || finalSafetyResult.cached
    };
    
    return {
      ...metadataResult,
      safety: combinedSafety
    };
  } catch (error) {
    console.error('URL info error:', error);
    return {
      title: null,
      ogImage: null,
      finalUrl: url,
      error: error.message,
      safety: { safe: true, skipCheck: true }
    };
  }
}

// スキャンを記録
async function handleRecordScan(data, request) {
  const { url, format, anonymousUserId, location, attributes, isShared, screenWidth } = data;
  
  // バリデーション
  if (!url || typeof url !== 'string') {
    throw new Error('Valid URL is required');
  }
  
  if (!anonymousUserId || typeof anonymousUserId !== 'string') {
    throw new Error('User ID is required');
  }
  
  // レート制限チェック
  const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
  const recentScans = await admin.firestore()
    .collection('scanner_history')
    .where('anonymousUserId', '==', anonymousUserId)
    .where('timestamp', '>', oneMinuteAgo)
    .limit(10)
    .get();
  
  if (recentScans.size >= 10) {
    throw new Error('Too many scans. Please wait a moment.');
  }
  
  const db = admin.firestore();
  
  try {
    // URLの正規化
    const normalizedUrl = normalizeURL(url);
    
    // 重複チェック
    const duplicateCheck = await db.collection('scanner_history')
      .where('anonymousUserId', '==', anonymousUserId)
      .where('content', '==', normalizedUrl)
      .where('timestamp', '>', oneMinuteAgo)
      .limit(1)
      .get();
    
    if (!duplicateCheck.empty) {
      // 重複スキャンでも、そのユーザーのshareRankとscanCountを返す
      const duplicateDoc = duplicateCheck.docs[0];
      const duplicateData = duplicateDoc.data();
      
      // このユーザーの全スキャン回数を取得
      const userAllScans = await db.collection('scanner_history')
        .where('anonymousUserId', '==', anonymousUserId)
        .where('content', '==', normalizedUrl)
        .get();
      
      return {
        success: true,
        duplicate: true,
        scanId: duplicateDoc.id,
        shareRank: duplicateData.shareRank || null,
        scanCount: userAllScans.size
      };
    }
    
    // Step 1: 最初にURLメタデータを取得（リダイレクトも検出）
    let urlMetadata;
    try {
      urlMetadata = await fetchUrlMetadata(normalizedUrl);
    } catch (fetchError) {
      console.error('Error fetching URL metadata:', fetchError);
      // エラーが発生してもスキャンは記録する（メタデータなしで）
      urlMetadata = {
        title: null,
        ogImage: null,
        description: null,
        finalUrl: normalizedUrl,
        error: fetchError.message
      };
    }
    
    const finalUrl = urlMetadata.finalUrl || normalizedUrl;
    const normalizedFinalUrl = normalizeURL(finalUrl);
    const isRedirected = normalizedUrl !== normalizedFinalUrl;
    
    // Step 2: 最終URLに基づいてshareRankとscanCountを計算
    const finalUrlHash = crypto.createHash('sha256').update(normalizedFinalUrl).digest('hex');
    
    // 最終URLに対する既存のスキャンを複数のフィールドで検索
    // 注意: 古いデータはfinalUrlフィールドを持たない可能性があるため、複数の検索を実行
    const uniqueUsers = new Set();
    let userScanCount = 0;
    
    // 1. finalUrlフィールドで検索（新しいデータ）
    if (isRedirected) {
      const finalUrlScans = await db.collection('scanner_history')
        .where('finalUrl', '==', normalizedFinalUrl)
        .get();
      
      finalUrlScans.forEach(doc => {
        const data = doc.data();
        uniqueUsers.add(data.anonymousUserId);
        if (data.anonymousUserId === anonymousUserId) {
          userScanCount++;
        }
      });
    }
    
    // 2. contentフィールドで検索（直接アクセスまたは古いデータ）
    const contentScans = await db.collection('scanner_history')
      .where('content', '==', normalizedFinalUrl)
      .get();
    
    contentScans.forEach(doc => {
      const data = doc.data();
      uniqueUsers.add(data.anonymousUserId);
      if (data.anonymousUserId === anonymousUserId) {
        userScanCount++;
      }
    });
    
    // 3. normalizedUrlフィールドで検索（新しいデータ形式）
    const normalizedUrlScans = await db.collection('scanner_history')
      .where('normalizedUrl', '==', normalizedFinalUrl)
      .get();
    
    normalizedUrlScans.forEach(doc => {
      const data = doc.data();
      uniqueUsers.add(data.anonymousUserId);
      if (data.anonymousUserId === anonymousUserId) {
        userScanCount++;
      }
    });
    
    // 4. URLのバリエーション（末尾スラッシュの有無）も確認
    const urlVariant = normalizedFinalUrl.endsWith('/') 
      ? normalizedFinalUrl.slice(0, -1) 
      : normalizedFinalUrl + '/';
    
    const variantScans = await db.collection('scanner_history')
      .where('content', '==', urlVariant)
      .get();
    
    variantScans.forEach(doc => {
      const data = doc.data();
      uniqueUsers.add(data.anonymousUserId);
      if (data.anonymousUserId === anonymousUserId) {
        userScanCount++;
      }
    });
    
    // 現在のユーザーがまだスキャンしていない場合、順位を計算
    const shareRank = uniqueUsers.has(anonymousUserId) ? uniqueUsers.size : uniqueUsers.size + 1;
    
    console.log(`ShareRank calculation - URL: ${normalizedFinalUrl}, Unique users: ${uniqueUsers.size}, Current user rank: ${shareRank}`);
    // 今回のスキャンを含めた回数
    const currentScanCount = userScanCount + 1;
    
    // Step 3: トランザクションで全ての更新を実行
    let finalShareRank = null; // トランザクション外で使用するために定義
    let transactionUserScanCount = 0; // トランザクション外で使用するために定義
    const scanId = await db.runTransaction(async (transaction) => {
      // Step 3.1: 全ての読み取りを最初に実行
      const finalUrlRef = db.collection('url_masters').doc(finalUrlHash);
      const finalUrlDoc = await transaction.get(finalUrlRef);
      
      let originalUrlDoc = null;
      let originalUrlRef = null;
      let originalUrlHash = null;
      
      if (isRedirected) {
        originalUrlHash = crypto.createHash('sha256').update(normalizedUrl).digest('hex');
        originalUrlRef = db.collection('url_masters').doc(originalUrlHash);
        originalUrlDoc = await transaction.get(originalUrlRef);
      }
      
      // URLの統計情報ドキュメントも読み取り
      const statsRef = db.collection('url_statistics').doc(finalUrlHash);
      const statsDoc = await transaction.get(statsRef);
      
      // 最適化されたshareRank計算
      finalShareRank = null; // 外側で既に宣言済み
      transactionUserScanCount = 0; // 外側で既に宣言済み
      
      // このユーザーの過去のスキャンを確認（1クエリのみ）
      const userPreviousScansQuery = db.collection('scanner_history')
        .where('anonymousUserId', '==', anonymousUserId)
        .where('finalUrl', '==', normalizedFinalUrl)
        .orderBy('timestamp', 'asc')
        .limit(1);
      
      const userPreviousScans = await transaction.get(userPreviousScansQuery);
      
      // 代替検索：finalUrlがnullの場合のために、contentでも検索
      let userPreviousScansAlternative = null;
      if (userPreviousScans.empty) {
        const userPreviousScansQueryAlt = db.collection('scanner_history')
          .where('anonymousUserId', '==', anonymousUserId)
          .where('content', '==', normalizedFinalUrl)
          .orderBy('timestamp', 'asc')
          .limit(1);
        userPreviousScansAlternative = await transaction.get(userPreviousScansQueryAlt);
      }
      
      const hasScannedBefore = !userPreviousScans.empty || (userPreviousScansAlternative && !userPreviousScansAlternative.empty);
      
      if (hasScannedBefore) {
        // 既存ユーザー：保存済みのshareRankを使用
        const previousScan = !userPreviousScans.empty 
          ? userPreviousScans.docs[0] 
          : userPreviousScansAlternative.docs[0];
        finalShareRank = previousScan.data().shareRank || 1;
        
        // このユーザーの合計スキャン回数を取得
        const userAllScansQuery = db.collection('scanner_history')
          .where('anonymousUserId', '==', anonymousUserId)
          .where('finalUrl', '==', normalizedFinalUrl);
        const userAllScans = await transaction.get(userAllScansQuery);
        transactionUserScanCount = userAllScans.size;
        
        console.log(`Existing user - Using saved shareRank: ${finalShareRank}, Total scans: ${transactionUserScanCount}`);
      } else {
        // 新規ユーザー：url_statisticsのlastAssignedRankを使用
        const currentStats = statsDoc.exists ? statsDoc.data() : {};
        const lastAssignedRank = currentStats.lastAssignedRank || 0;
        finalShareRank = lastAssignedRank + 1;
        
        console.log(`New user - Assigning new shareRank: ${finalShareRank}`);
      }
      
      // Step 3.2: 全ての書き込みを実行
      // スキャン履歴を保存
      const scanRef = db.collection('scanner_history').doc();
      const userAgent = request.rawRequest?.headers['user-agent'] || 'Unknown';
      
      const scanData = {
        content: normalizedUrl,
        normalizedContent: normalizedUrl,
        originalUrl: url,
        format: format || 'QR_CODE',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        anonymousUserId,
        userAgent: userAgent,
        screenWidth: screenWidth || null,
        location: location || null,
        // attributesをフラットに展開
        gender: attributes?.gender || '',
        birthYear: attributes?.birthYear || null,
        isPublic: isShared || false,
        shareRank: finalShareRank,
        // リダイレクト情報を追加
        redirected: isRedirected,
        finalUrl: isRedirected ? normalizedFinalUrl : null,
        // メタデータも保存
        title: urlMetadata.title || null,
        ogImage: urlMetadata.ogImage || null,
        description: urlMetadata.description || null,
      };
      
      transaction.set(scanRef, scanData);
      
      // URLの統計情報を更新
      if (statsDoc.exists) {
        // 既存の統計を更新
        const stats = statsDoc.data();
        const uniqueUsers = stats.uniqueUsers || {};
        uniqueUsers[data.anonymousUserId] = true;
        
        // 性別カウントを更新
        const genderBreakdown = stats.genderBreakdown || {};
        if (attributes.gender) {
          const genderLabel = attributes.gender === 'male' ? '男性' : 
                             attributes.gender === 'female' ? '女性' : 
                             'その他';
          genderBreakdown[genderLabel] = (genderBreakdown[genderLabel] || 0) + 1;
        }
        
        // 年代カウントを更新
        const ageGroupBreakdown = stats.ageGroupBreakdown || {};
        if (attributes.birthYear) {
          const currentYear = new Date().getFullYear();
          const age = currentYear - attributes.birthYear;
          const ageGroup = age < 20 ? '10代' : 
                          age < 30 ? '20代' : 
                          age < 40 ? '30代' : 
                          age < 50 ? '40代' : 
                          age < 60 ? '50代' : 
                          '60代以上';
          ageGroupBreakdown[ageGroup] = (ageGroupBreakdown[ageGroup] || 0) + 1;
        }
        
        // エリアカウントを更新
        const locationCounts = stats.locationCounts || {};
        if (location) {
          const locationKey = location.city || location.region || '不明';
          if (!locationCounts[locationKey]) {
            locationCounts[locationKey] = {
              city: location.city,
              region: location.region,
              count: 0
            };
          }
          locationCounts[locationKey].count++;
        }
        
        transaction.update(statsRef, {
          totalScans: admin.firestore.FieldValue.increment(1),
          uniqueUsers: uniqueUsers,
          uniqueUserCount: Object.keys(uniqueUsers).length,
          genderBreakdown: genderBreakdown,
          ageGroupBreakdown: ageGroupBreakdown,
          locationCounts: locationCounts,
          lastScan: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          // 新規ユーザーの場合のみlastAssignedRankを更新
          ...(hasScannedBefore ? {} : { lastAssignedRank: finalShareRank })
        });
      } else {
        // 新規統計を作成
        const uniqueUsers = {};
        uniqueUsers[data.anonymousUserId] = true;
        
        const genderBreakdown = {};
        if (attributes.gender) {
          const genderLabel = attributes.gender === 'male' ? '男性' : 
                             attributes.gender === 'female' ? '女性' : 
                             'その他';
          genderBreakdown[genderLabel] = 1;
        }
        
        const ageGroupBreakdown = {};
        if (attributes.birthYear) {
          const currentYear = new Date().getFullYear();
          const age = currentYear - attributes.birthYear;
          const ageGroup = age < 20 ? '10代' : 
                          age < 30 ? '20代' : 
                          age < 40 ? '30代' : 
                          age < 50 ? '40代' : 
                          age < 60 ? '50代' : 
                          '60代以上';
          ageGroupBreakdown[ageGroup] = 1;
        }
        
        const locationCounts = {};
        if (location) {
          const locationKey = location.city || location.region || '不明';
          locationCounts[locationKey] = {
            city: location.city,
            region: location.region,
            count: 1
          };
        }
        
        transaction.set(statsRef, {
          url: normalizedFinalUrl,
          totalScans: 1,
          uniqueUsers: uniqueUsers,
          uniqueUserCount: 1,
          genderBreakdown: genderBreakdown,
          ageGroupBreakdown: ageGroupBreakdown,
          locationCounts: locationCounts,
          firstScan: admin.firestore.FieldValue.serverTimestamp(),
          lastScan: admin.firestore.FieldValue.serverTimestamp(),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          lastAssignedRank: finalShareRank // 初回は必ず1
        });
      }
      
      // 最終URLのurl_mastersを更新
      if (finalUrlDoc.exists) {
        transaction.update(finalUrlRef, {
          scanCount: admin.firestore.FieldValue.increment(1),
          lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } else {
        transaction.set(finalUrlRef, {
          content: normalizedFinalUrl,
          normalizedContent: normalizedFinalUrl,
          scanCount: 1,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      
      // リダイレクトの場合、元URLのドキュメントも作成/更新
      if (isRedirected && originalUrlRef) {
        if (originalUrlDoc && originalUrlDoc.exists) {
          // 既存の場合はリダイレクト情報のみ更新
          transaction.update(originalUrlRef, {
            redirectsTo: normalizedFinalUrl,
            isRedirect: true,
            lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        } else {
          // 新規の場合はカウント0で作成
          transaction.set(originalUrlRef, {
            content: normalizedUrl,
            normalizedContent: normalizedUrl,
            scanCount: 0, // 元URLはカウントしない
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
            redirectsTo: normalizedFinalUrl,
            isRedirect: true,
          });
        }
        
        // 最終URLにリダイレクト元を記録
        const currentRedirectSources = finalUrlDoc.exists && finalUrlDoc.data().redirectSources || [];
        if (!currentRedirectSources.includes(normalizedUrl)) {
          transaction.update(finalUrlRef, {
            redirectSources: admin.firestore.FieldValue.arrayUnion(normalizedUrl)
          });
        }
      }
      
      return scanRef.id;
    });
    
    // Step 5: URLの安全性チェック（トランザクション外で実行）
    const urlInfo = await handleGetURLInfo({ url: normalizedUrl });
    
    return {
      success: true,
      scanId: scanId,
      urlHash: finalUrlHash,
      urlInfo: {
        ...urlInfo,
        ...urlMetadata, // fetchUrlMetadataで取得した情報も含める
      },
      shareRank: finalShareRank,
      scanCount: transactionUserScanCount + 1 // ユーザーの何回目のスキャンか
    };
  } catch (error) {
    console.error('Scan recording error:', error);
    console.error('Error details:', error.message, error.stack);
    // より具体的なエラーメッセージを返す
    throw new Error(`Failed to record scan: ${error.message || 'Unknown error'}`);
  }
}

// スキャン履歴を取得
async function handleGetScanHistory(data) {
  const { anonymousUserId, limit = 20, startAfter, url } = data;
  
  if (!anonymousUserId) {
    throw new Error('User ID is required');
  }
  
  const db = admin.firestore();
  let query = db.collection('scanner_history')
    .where('anonymousUserId', '==', anonymousUserId);
  
  let snapshot; // snapshot変数を宣言
    
  // 特定のURLでフィルタする場合
  if (url) {
    // 元のURLまたはリダイレクト先URLのいずれかに一致するものを検索
    // 2つのクエリを実行して結果をマージする
    const [originalUrlQuery, finalUrlQuery] = await Promise.all([
      // 元のURLで検索
      db.collection('scanner_history')
        .where('anonymousUserId', '==', anonymousUserId)
        .where('content', '==', url)
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get(),
      // リダイレクト先URLで検索
      db.collection('scanner_history')
        .where('anonymousUserId', '==', anonymousUserId)
        .where('finalUrl', '==', url)
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get()
    ]);
    
    // 結果をマージして重複を除去
    const mergedDocs = new Map();
    originalUrlQuery.forEach(doc => mergedDocs.set(doc.id, doc));
    finalUrlQuery.forEach(doc => mergedDocs.set(doc.id, doc));
    
    // timestamp でソートし、limit を適用
    const sortedDocs = Array.from(mergedDocs.values())
      .sort((a, b) => {
        const aTime = a.data().timestamp?.toMillis() || 0;
        const bTime = b.data().timestamp?.toMillis() || 0;
        return bTime - aTime;
      })
      .slice(0, limit);
    
    // 以下の処理のためにsnapshot形式に変換
    snapshot = {
      forEach: (callback) => sortedDocs.forEach(callback),
      empty: sortedDocs.length === 0
    };
  } else {
    // URLフィルタなしの場合は通常のクエリ
    query = query.orderBy('timestamp', 'desc')
      .limit(limit);
    
    if (startAfter) {
      const startDoc = await db.collection('scanner_history').doc(startAfter).get();
      if (startDoc.exists) {
        query = query.startAfter(startDoc);
      }
    }
    
    snapshot = await query.get();
  }
  
  // ここから先は共通処理
  const history = [];
  
  // URL毎のscanCountを取得するため、URLハッシュのリストを作成
  const urlHashes = new Set();
  const urlToHashMap = new Map();
  
  snapshot.forEach(doc => {
    const data = doc.data();
    // finalUrlがある場合はそれを使用、なければcontentを使用
    const urlForCount = data.finalUrl || data.normalizedContent || data.content;
    if (urlForCount) {
      const normalizedUrl = normalizeURL(urlForCount);
      const urlHash = crypto.createHash('sha256').update(normalizedUrl).digest('hex');
      urlHashes.add(urlHash);
      urlToHashMap.set(normalizedUrl, urlHash);
    }
  });
  
  // url_mastersからscanCountを一括取得（inクエリの制限を考慮してバッチ処理）
  const scanCounts = new Map();
  if (urlHashes.size > 0) {
    const urlHashArray = Array.from(urlHashes);
    const batchSize = 10; // Firestore inクエリの制限
    
    for (let i = 0; i < urlHashArray.length; i += batchSize) {
      const batch = urlHashArray.slice(i, i + batchSize);
      const urlMasterDocs = await db.collection('url_masters')
        .where(admin.firestore.FieldPath.documentId(), 'in', batch)
        .get();
      
      urlMasterDocs.forEach(doc => {
        const data = doc.data();
        scanCounts.set(doc.id, data.scanCount || 0);
      });
    }
  }
  
  // 履歴データを構築
  snapshot.forEach(doc => {
    const data = doc.data();
    const timestamp = data.timestamp?.toDate?.() || data.timestamp || new Date();
    
    // finalUrlがある場合はそれを使用、なければcontentを使用
    const urlForCount = data.finalUrl || data.normalizedContent || data.content;
    const urlHash = urlForCount ? crypto.createHash('sha256').update(normalizeURL(urlForCount)).digest('hex') : null;
    const scanCount = urlHash ? scanCounts.get(urlHash) : 0;
    
    history.push({
      id: doc.id,
      ...data,
      timestamp: timestamp instanceof Date ? timestamp.toISOString() : timestamp,
      scanCount: scanCount
    });
  });
  
  return { history, hasMore: history.length === limit };
}

// 共有スキャンを取得
async function handleGetSharedScans(data) {
  const { filter = 'recent', limit = 20, startAfter, location, userId, attributes } = data;
  
  // デバッグログ
  console.log('handleGetSharedScans called with:', { filter, userId, attributes });
  
  const db = admin.firestore();
  let query = db.collection('scanner_history')
    .where('isPublic', '==', true);
  
  // フィルター適用
  switch (filter) {
    case 'popular':
      query = query.orderBy('shareRank', 'desc');
      break;
    case 'location':
      if (location && location.region) {
        query = query.where('location.region', '==', location.region);
      }
      query = query.orderBy('timestamp', 'desc');
      break;
    case 'user':
      if (userId) {
        query = query.where('anonymousUserId', '==', userId);
      }
      query = query.orderBy('timestamp', 'desc');
      break;
    case 'sameAttributes':
      // Firestoreの制約上、!=を使う場合は最初にorderByが必要
      if (userId) {
        query = query.orderBy('anonymousUserId').where('anonymousUserId', '!=', userId);
      }
      if (attributes) {
        // 旧データ構造の直接フィールドを使用
        if (attributes.gender) {
          query = query.where('gender', '==', attributes.gender);
        }
        if (attributes.birthYear) {
          // birthYearを整数に変換して比較
          const birthYearInt = typeof attributes.birthYear === 'string' ? parseInt(attributes.birthYear) : attributes.birthYear;
          query = query.where('birthYear', '==', birthYearInt);
        }
      }
      query = query.orderBy('timestamp', 'desc');
      break;
    case 'recent':
    default:
      query = query.orderBy('timestamp', 'desc');
  }
  
  query = query.limit(limit);
  
  if (startAfter) {
    const startDoc = await db.collection('scanner_history').doc(startAfter).get();
    if (startDoc.exists) {
      query = query.startAfter(startDoc);
    }
  }
  
  const snapshot = await query.get();
  const scans = [];
  
  // URL毎のscanCountを取得するため、URLハッシュのリストを作成
  const urlHashes = new Set();
  const urlToHashMap = new Map();
  
  snapshot.forEach(doc => {
    const data = doc.data();
    // finalUrlがある場合はそれを使用、なければcontentを使用
    const urlForCount = data.finalUrl || data.normalizedContent || data.content;
    if (urlForCount) {
      const normalizedUrl = normalizeURL(urlForCount);
      const urlHash = crypto.createHash('sha256').update(normalizedUrl).digest('hex');
      urlHashes.add(urlHash);
      urlToHashMap.set(normalizedUrl, urlHash);
    }
  });
  
  // url_mastersからscanCountを一括取得（inクエリの制限を考慮してバッチ処理）
  const scanCounts = new Map();
  if (urlHashes.size > 0) {
    const urlHashArray = Array.from(urlHashes);
    const batchSize = 10; // Firestore inクエリの制限
    
    for (let i = 0; i < urlHashArray.length; i += batchSize) {
      const batch = urlHashArray.slice(i, i + batchSize);
      const urlMasterDocs = await db.collection('url_masters')
        .where(admin.firestore.FieldPath.documentId(), 'in', batch)
        .get();
      
      urlMasterDocs.forEach(doc => {
        const data = doc.data();
        scanCounts.set(doc.id, data.scanCount || 0);
      });
    }
  }
  
  // スキャンデータを構築
  snapshot.forEach(doc => {
    const data = doc.data();
    const timestamp = data.timestamp?.toDate?.() || data.timestamp || new Date();
    const sharedAt = data.sharedAt?.toDate?.() || data.sharedAt || data.timestamp?.toDate?.() || data.timestamp || new Date();
    
    // finalUrlがある場合はそれを使用、なければcontentを使用
    const urlForCount = data.finalUrl || data.normalizedContent || data.content;
    const urlHash = urlForCount ? crypto.createHash('sha256').update(normalizeURL(urlForCount)).digest('hex') : null;
    const scanCount = urlHash ? scanCounts.get(urlHash) : 0;
    
    scans.push({
      id: doc.id,
      ...data,
      timestamp: timestamp instanceof Date ? timestamp.toISOString() : timestamp,
      sharedAt: sharedAt instanceof Date ? sharedAt.toISOString() : sharedAt,
      scanCount: scanCount
    });
  });
  
  return { scans, hasMore: scans.length === limit };
}

// スキャンを共有
async function handleShareScan(data) {
  const { scanId, anonymousUserId } = data;
  
  if (!scanId || !anonymousUserId) {
    throw new Error('Required parameters missing');
  }
  
  const db = admin.firestore();
  const scanRef = db.collection('scanner_history').doc(scanId);
  const scanDoc = await scanRef.get();
  
  if (!scanDoc.exists) {
    throw new Error('Scan not found');
  }
  
  const scanData = scanDoc.data();
  if (scanData.anonymousUserId !== anonymousUserId) {
    throw new Error('Unauthorized');
  }
  
  if (scanData.isPublic) {
    return { 
      success: true, 
      alreadyShared: true,
      shareRank: scanData.shareRank  // 既存のshareRankを返す
    };
  }
  
  // 共有フラグのみを更新（shareRankは変更しない）
  await scanRef.update({
    isPublic: true,
    sharedAt: admin.firestore.FieldValue.serverTimestamp(),
    // shareRankは更新しない（スキャン時に確定済み）
  });
  
  return { 
    success: true,
    shareRank: scanData.shareRank  // 既存のshareRankを返す
  };
}

// ユーザー属性を更新
async function handleUpdateUserAttributes(data) {
  const { anonymousUserId, gender, birthYear } = data;
  
  if (!anonymousUserId) {
    throw new Error('User ID is required');
  }
  
  // バリデーション
  if (gender && !['male', 'female', ''].includes(gender)) {
    throw new Error('Invalid gender');
  }
  
  if (birthYear && (birthYear < 1900 || birthYear > new Date().getFullYear())) {
    throw new Error('Invalid birth year');
  }
  
  const db = admin.firestore();
  const userRef = db.collection('users').doc(anonymousUserId);
  
  await userRef.set({
    anonymousUserId,
    gender: gender || '',
    birthYear: birthYear || null,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
  
  return { success: true };
}

// URL統計を取得
async function handleGetURLStats(data) {
  const { url } = data;
  
  if (!url) {
    throw new Error('URL is required');
  }
  
  const normalizedUrl = normalizeURL(url);
  const urlHash = crypto.createHash('sha256').update(normalizedUrl).digest('hex');
  
  const db = admin.firestore();
  const urlDoc = await db.collection('url_masters').doc(urlHash).get();
  
  if (!urlDoc.exists) {
    return { exists: false };
  }
  
  const stats = urlDoc.data();
  return {
    exists: true,
    scanCount: stats.scanCount || 0,
    lastScannedAt: stats.lastScannedAt?.toDate() || null,
    createdAt: stats.createdAt?.toDate() || null,
  };
}

// ユーザー統計を取得
async function handleGetUserStatistics(data) {
  const { userId } = data;
  
  if (!userId) {
    throw new Error('User ID is required');
  }
  
  try {
    const db = admin.firestore();
    const statsDoc = await db.collection('user_statistics').doc(userId).get();
    
    if (statsDoc.exists) {
      return statsDoc.data();
    }
    
    // 統計情報が存在しない場合はデフォルト値を返す
    return {
      daily: { total: 0 },
      monthly: { total: 0 },
      yearly: { total: 0 }
    };
  } catch (error) {
    console.error('Error in handleGetUserStatistics:', error);
    console.error('Error details:', error.message, error.stack);
    // エラーでもデフォルト値を返す
    return {
      daily: { total: 0 },
      monthly: { total: 0 },
      yearly: { total: 0 }
    };
  }
}

// グローバル統計を取得
async function handleGetGlobalStatistics(data) {
  try {
    const db = admin.firestore();
    const statsDoc = await db.collection('global_statistics').doc('totals').get();
    
    if (statsDoc.exists) {
      const data = statsDoc.data();
      console.log('Global statistics found:', data);
      return data;
    }
    
    console.log('Global statistics not found, returning defaults');
    // 統計情報が存在しない場合はデフォルト値を返す
    return {
      daily: { total: 0 },
      monthly: { total: 0 },
      yearly: { total: 0 }
    };
  } catch (error) {
    console.error('Error in handleGetGlobalStatistics:', error);
    throw error;
  }
}

// ユーザーランキングを取得
async function handleGetUserRankings(data) {
  const { userId } = data;
  
  if (!userId) {
    throw new Error('User ID is required');
  }
  
  try {
    const db = admin.firestore();
    const rankingDoc = await db.collection('user_rankings').doc(userId).get();
    
    if (rankingDoc.exists) {
      return rankingDoc.data();
    }
    
    // ランキング情報が存在しない場合はnullを返す
    return {
      daily: { rank: null, previousRank: null },
      monthly: { rank: null, previousRank: null },
      yearly: { rank: null, previousRank: null }
    };
  } catch (error) {
    console.error('Error in handleGetUserRankings:', error);
    console.error('Error details:', error.message, error.stack);
    // エラーでもデフォルト値を返す
    return {
      daily: { rank: null, previousRank: null },
      monthly: { rank: null, previousRank: null },
      yearly: { rank: null, previousRank: null }
    };
  }
}

// URLが既に共有されているかチェック
async function handleCheckUrlShared(data) {
  const { url } = data;
  
  if (!url) {
    throw new Error('URL is required');
  }
  
  const db = admin.firestore();
  const query = db.collection('scanner_history')
    .where('content', '==', url) // 旧構造のcontentフィールドを使用
    .where('isPublic', '==', true)
    .limit(1);
  
  const snapshot = await query.get();
  return { isShared: !snapshot.empty };
}

// ドキュメント情報を更新
async function handleUpdateDocumentInfo(data) {
  const { docId, title, ogImage, safety, redirectInfo, description } = data;
  
  if (!docId) {
    throw new Error('Document ID is required');
  }
  
  const db = admin.firestore();
  const docRef = db.collection('scanner_history').doc(docId);
  
  // 現在のドキュメントを取得
  const docSnap = await docRef.get();
  if (!docSnap.exists) {
    throw new Error('Document not found');
  }
  
  const currentData = docSnap.data();
  
  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (ogImage !== undefined) updateData.ogImage = ogImage;
  if (safety !== undefined) updateData.safety = safety;
  if (redirectInfo !== undefined) {
    updateData.finalUrl = redirectInfo.finalUrl;
    updateData.redirected = redirectInfo.redirected;
  }
  if (description !== undefined) updateData.description = description;
  
  if (Object.keys(updateData).length === 0) {
    throw new Error('No update data provided');
  }
  
  // ドキュメントを更新
  await docRef.update(updateData);
  
  // Note: リダイレクト処理は handleRecordScan で行われるため、ここでは url_masters の更新は不要
  
  return { success: true };
}

// 履歴を削除
async function handleDeleteHistory(data) {
  const { docId, anonymousUserId } = data;
  
  if (!docId || !anonymousUserId) {
    throw new Error('Document ID and User ID are required');
  }
  
  const db = admin.firestore();
  const docRef = db.collection('scanner_history').doc(docId);
  
  // ドキュメントの存在確認と所有者確認
  const doc = await docRef.get();
  if (!doc.exists) {
    throw new Error('Document not found');
  }
  
  const docData = doc.data();
  if (docData.anonymousUserId !== anonymousUserId) {
    throw new Error('Unauthorized: You can only delete your own history');
  }
  
  // ドキュメントを削除
  await docRef.delete();
  
  return { success: true, deletedId: docId };
}

// URL正規化関数
function normalizeURL(url) {
  try {
    const urlObj = new URL(url);
    // クエリパラメータをソート
    const params = new URLSearchParams(urlObj.search);
    const sortedParams = new URLSearchParams([...params].sort());
    urlObj.search = sortedParams.toString();
    // 末尾のスラッシュを削除
    let normalized = urlObj.href;
    if (normalized.endsWith('/') && urlObj.pathname !== '/') {
      normalized = normalized.slice(0, -1);
    }
    return normalized;
  } catch {
    return url;
  }
}

// リダイレクト時にurl_mastersを更新する関数
async function updateUrlMasterForRedirect(originalUrl, finalUrl, db) {
  const crypto = require('crypto');
  
  // 両方のURLを正規化
  const normalizedOriginal = normalizeURL(originalUrl);
  const normalizedFinal = normalizeURL(finalUrl);
  
  // 同じURLの場合は何もしない
  if (normalizedOriginal === normalizedFinal) {
    return;
  }
  
  // ハッシュを生成
  const originalHash = crypto.createHash('sha256').update(normalizedOriginal).digest('hex');
  const finalHash = crypto.createHash('sha256').update(normalizedFinal).digest('hex');
  
  // トランザクションで更新
  await db.runTransaction(async (transaction) => {
    const originalRef = db.collection('url_masters').doc(originalHash);
    const finalRef = db.collection('url_masters').doc(finalHash);
    
    // 両方のドキュメントを取得
    const [originalDoc, finalDoc] = await Promise.all([
      transaction.get(originalRef),
      transaction.get(finalRef)
    ]);
    
    const originalData = originalDoc.exists ? originalDoc.data() : null;
    const finalData = finalDoc.exists ? finalDoc.data() : null;
    
    // 元URLが既にリダイレクト設定済みかチェック
    const isAlreadyRedirected = originalData?.redirectsTo === normalizedFinal;
    
    // 最終URLのドキュメントを作成または更新
    if (finalDoc.exists) {
      // 既にリダイレクト設定済みの場合は、カウントを増やさない
      if (!isAlreadyRedirected) {
        transaction.update(finalRef, {
          scanCount: admin.firestore.FieldValue.increment(originalData?.scanCount || 1),
          lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
          // リダイレクト元URLのリストを保持
          redirectSources: admin.firestore.FieldValue.arrayUnion(normalizedOriginal)
        });
      } else {
        // 既にリダイレクト済みの場合は、最終スキャン時刻のみ更新
        transaction.update(finalRef, {
          lastScannedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    } else {
      // 新規作成（初回は必ず1）
      transaction.set(finalRef, {
        content: normalizedFinal,
        normalizedContent: normalizedFinal,
        scanCount: 1,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
        redirectSources: [normalizedOriginal]
      });
    }
    
    // 元URLのドキュメントを更新（リダイレクト先を記録）
    if (originalDoc.exists) {
      transaction.update(originalRef, {
        redirectsTo: normalizedFinal,
        isRedirect: true
      });
    } else {
      // 元URLのドキュメントがまだない場合（初回スキャン時）
      transaction.set(originalRef, {
        content: normalizedOriginal,
        normalizedContent: normalizedOriginal,
        scanCount: 1,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastScannedAt: admin.firestore.FieldValue.serverTimestamp(),
        redirectsTo: normalizedFinal,
        isRedirect: true
      });
    }
  });
}

// URLのメタデータを取得する関数
async function fetchUrlMetadata(url, redirectCount = 0) {
  const maxRedirects = 5;
  
  // リダイレクト回数の上限チェック
  if (redirectCount >= maxRedirects) {
    return {
      title: null,
      ogImage: null,
      finalUrl: url,
      error: 'Too many redirects'
    };
  }
  
  try {
    // URLが有効かチェック
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const requestModule = isHttps ? https : http;
    
    return new Promise((resolve, reject) => {
      const options = {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; QRiousScanner/1.0; +https://qrious-scanner.web.app)'
        },
        timeout: 15000 // 15秒に延長
      };
      
      // htmlをスコープの外に定義
      let html = '';
      let titleFound = false;
      let ogImageFound = false;
      let descriptionFound = false;
      let titleFoundAt = 0; // タイトルが見つかった位置
      let isResolved = false; // 解決済みフラグ
      
      const req = requestModule.get(url, options, (res) => {
        // リダイレクトを処理
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          req.abort();
          isResolved = true;
          
          // リダイレクト先のURLを構築
          let redirectUrl = res.headers.location;
          try {
            if (!redirectUrl.startsWith('http')) {
              // 相対URLの場合は絶対URLに変換
              const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
              redirectUrl = new URL(redirectUrl, baseUrl).toString();
            }
          } catch (urlError) {
            console.error('Invalid redirect URL:', redirectUrl, urlError);
            resolve({
              title: null,
              ogImage: null,
              description: null,
              finalUrl: url,
              error: `Invalid redirect URL: ${redirectUrl}`
            });
            return;
          }
          
          console.log(`Redirecting from ${url} to ${redirectUrl}`);
          
          // リダイレクト先のURLで再帰的に取得
          fetchUrlMetadata(redirectUrl, redirectCount + 1)
            .then(result => {
              // 元のURLも保持
              result.originalUrl = url;
              result.redirected = true;
              resolve(result);
            })
            .catch(error => {
              console.error('Error fetching redirected URL metadata:', error);
              resolve({
                title: null,
                ogImage: null,
                description: null,
                finalUrl: url,
                error: `Redirect failed: ${error.message}`
              });
            });
          return;
        }
        
        // 200以外のステータスは早期終了
        if (res.statusCode !== 200) {
          isResolved = true;
          resolve({
            title: null,
            ogImage: null,
            description: null,
            finalUrl: url,
            statusCode: res.statusCode
          });
          return;
        }
        
        res.on('data', (chunk) => {
          html += chunk;
          
          // タイトル、OG画像、descriptionの検出
          if (!titleFound) {
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i) || 
                              html.match(/<meta[^>]*property\s*=\s*["']?og:title["']?[^>]*content\s*=\s*["']([^"'>]*?)["']/i);
            if (titleMatch) {
              titleFound = true;
              titleFoundAt = html.length; // タイトルが見つかった位置を記録
            }
          }
          
          if (!ogImageFound) {
            const ogImageMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:image["']?[^>]*content\s*=\s*["']([^"'>]*?)["']/i) ||
                                 html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:image["']?/i);
            if (ogImageMatch) {
              ogImageFound = true;
            }
          }
          
          if (!descriptionFound) {
            const descMatch = html.match(/<meta[^>]*name\s*=\s*["']?description["']?[^>]*content\s*=\s*["']([^"'>]*?)["']/i) ||
                             html.match(/<meta[^>]*property\s*=\s*["']?og:description["']?[^>]*content\s*=\s*["']([^"'>]*?)["']/i);
            if (descMatch) {
              descriptionFound = true;
            }
          }
          
          // 全ての主要な情報が見つかったら、少し余分に読んでからabort
          if (titleFound && ogImageFound && descriptionFound && html.length > titleFoundAt + 1024) {
            req.abort();
          }
          // タイトルとOG画像が見つかって十分読んだ場合もabort
          else if (titleFound && ogImageFound && html.length > titleFoundAt + 2048) {
            req.abort();
          }
          
          // 最大50KBまで（タイトルが遅い位置にあるサイトに対応）
          if (html.length > 51200) {
            req.abort();
          }
        });
        
        res.on('end', () => {
          if (isResolved) return; // 既に解決済みなら何もしない
          
          // タイトルタグを抽出
          const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
          const title = titleMatch ? titleMatch[1].trim() : null;
          
          // OGタイトルも確認（より柔軟な正規表現）
          let ogTitleMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:title["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
          if (!ogTitleMatch) {
            ogTitleMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:title["']?[^>]*>/i);
          }
          const ogTitle = ogTitleMatch ? ogTitleMatch[1].trim() : null;
          
          // OG画像も確認（複数パターンに対応）
          let ogImage = null;
          
          // property="og:image" content="..."
          let ogImageMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:image["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
          if (!ogImageMatch) {
            // content="..." property="og:image"（順番が逆のパターン）
            ogImageMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:image["']?[^>]*>/i);
          }
          if (ogImageMatch) {
            ogImage = ogImageMatch[1].trim();
            console.log('Found og:image:', ogImage);
          }
          
          // description の抽出
          let description = null;
          
          // 通常のdescriptionタグ（より柔軟な正規表現）
          let descMatch = html.match(/<meta[^>]*name\s*=\s*["']?description["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
          if (!descMatch) {
            descMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*name\s*=\s*["']?description["']?[^>]*>/i);
          }
          if (descMatch) {
            description = descMatch[1].trim();
            console.log('Found description:', description);
          }
          
          // OG descriptionも確認（より優先）
          let ogDescMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:description["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
          if (!ogDescMatch) {
            ogDescMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:description["']?[^>]*>/i);
          }
          if (ogDescMatch) {
            description = ogDescMatch[1].trim();
            console.log('Found og:description (overriding):', description);
          }
          
          console.log('Title found:', ogTitle || title);
          console.log('OG Image found:', ogImage);
          console.log('Description found:', description);
          
          isResolved = true;
          resolve({
            title: ogTitle || title || null,
            ogImage: ogImage || null,
            description: description || null,
            finalUrl: url,
            statusCode: res.statusCode
          });
        });
        
        res.on('error', (error) => {
          if (isResolved) return; // 既に解決済みなら無視
          
          // abort によるエラーは無視（abortハンドラーで処理済み）
          if (error.code === 'ECONNRESET') {
            return;
          }
          
          console.error('Response error:', error);
          isResolved = true;
          resolve({
            title: null,
            ogImage: null,
            finalUrl: url,
            error: error.message
          });
        });
      });
      
      req.on('error', (error) => {
        if (isResolved) return; // 既に解決済みなら無視
        
        console.error('Request error:', error);
        isResolved = true;
        resolve({
          title: null,
          ogImage: null,
          description: null,
          finalUrl: url,
          error: error.message
        });
      });
      
      req.on('timeout', () => {
        if (isResolved) return; // 既に解決済みなら無視
        
        console.log('Request timeout for URL:', url);
        req.abort();
        // abortハンドラーで処理されるのでここではresolveしない
      });
      
      req.on('abort', () => {
        if (isResolved) return; // 既に解決済みなら無視
        
        console.log('Request aborted for URL:', url, 'HTML length:', html.length);
        
        // abortされた場合でも取得できた部分から情報を抽出
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const title = titleMatch ? titleMatch[1].trim() : null;
        
        // OGタイトルも確認（abort時、より柔軟な正規表現）
        let ogTitleMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:title["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
        if (!ogTitleMatch) {
          ogTitleMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:title["']?[^>]*>/i);
        }
        const ogTitle = ogTitleMatch ? ogTitleMatch[1].trim() : null;
        
        // OG画像も確認（abort時）
        let ogImage = null;
        let ogImageMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:image["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
        if (!ogImageMatch) {
          ogImageMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:image["']?[^>]*>/i);
        }
        if (ogImageMatch) {
          ogImage = ogImageMatch[1].trim();
          console.log('Found og:image (abort):', ogImage);
        }
        
        console.log('Partial result - Title:', ogTitle || title, 'OG Image:', ogImage);
        
        // description の抽出（abort時も同様に）
        let description = null;
        let descMatch = html.match(/<meta[^>]*name\s*=\s*["']?description["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
        if (!descMatch) {
          descMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*name\s*=\s*["']?description["']?[^>]*>/i);
        }
        if (descMatch) {
          description = descMatch[1].trim();
          console.log('Found description (abort):', description);
        }
        let ogDescMatch = html.match(/<meta[^>]*property\s*=\s*["']?og:description["']?[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*>/i);
        if (!ogDescMatch) {
          ogDescMatch = html.match(/<meta[^>]*content\s*=\s*["']([^"'>]*?)["'][^>]*property\s*=\s*["']?og:description["']?[^>]*>/i);
        }
        if (ogDescMatch) {
          description = ogDescMatch[1].trim();
          console.log('Found og:description (abort, overriding):', description);
        }
        
        isResolved = true;
        resolve({
          title: ogTitle || title || null,
          ogImage: ogImage || null,
          description: description || null,
          finalUrl: url,
          statusCode: 200,
          partial: true
        });
      });
    });
  } catch (error) {
    console.error('URL parsing error:', error);
    return {
      title: null,
      ogImage: null,
      description: null,
      finalUrl: url,
      error: error.message
    };
  }
}

// Google Safe Browsing APIでURLの安全性をチェックする関数
async function checkUrlSafety(url) {
  const db = admin.firestore();
  const crypto = require('crypto');
  
  // URLのハッシュを生成（キャッシュキーとして使用）
  const urlHash = crypto.createHash('sha256').update(url).digest('hex');
  
  try {
    // キャッシュをチェック
    const cacheDoc = await db.collection('url_safety_cache').doc(urlHash).get();
    
    if (cacheDoc.exists) {
      const cached = cacheDoc.data();
      // キャッシュが有効期限内かチェック
      if (cached.expiresAt && cached.expiresAt.toDate() > new Date()) {
        console.log('Using cached safety check for:', url);
        return {
          safe: cached.safe,
          threats: cached.threats || [],
          message: cached.message || null,
          cached: true
        };
      }
    }
    
    // Google Safe Browsing API設定を取得
    // Secret Manager から API キーを取得
    const apiKey = GOOGLE_SAFEBROWSING_API_KEY.value();
    
    if (!apiKey) {
      console.log('Google Safe Browsing API key not configured');
      return { safe: true, skipCheck: true };
    }
    
    // APIキーの存在確認（デバッグ用）
    console.log('API Key exists:', !!apiKey);
    console.log('API Key type:', typeof apiKey);
    console.log('API Key length:', apiKey && typeof apiKey === 'string' ? apiKey.length : 'Not a string');
    
    // APIキーが適切に取得できているか確認
    if (!apiKey || typeof apiKey !== 'string' || apiKey.length === 0) {
      console.error('API key is not properly configured. Type:', typeof apiKey);
      return { safe: true, skipCheck: true, error: 'API key configuration error' };
    }
    
    // Safe Browsing API呼び出し
    const SAFE_BROWSING_API_URL = 'https://safebrowsing.googleapis.com/v4/threatMatches:find';
    
    const requestBody = {
      client: {
        clientId: 'qr-ious-scanner',
        clientVersion: '1.0.0'
      },
      threatInfo: {
        threatTypes: [
          'MALWARE',
          'SOCIAL_ENGINEERING', 
          'UNWANTED_SOFTWARE',
          'POTENTIALLY_HARMFUL_APPLICATION'
        ],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url }]
      }
    };
    
    const response = await fetch(`${SAFE_BROWSING_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Safe Browsing API Error:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText
      });
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }
    
    const result = await response.json();
    
    let safetyData;
    
    // 脅威が検出された場合
    if (result.matches && result.matches.length > 0) {
      const threats = result.matches.map(match => ({
        type: match.threatType,
        platform: match.platformType,
        threat: match.threat.url
      }));
      
      safetyData = {
        safe: false,
        threats,
        message: getThreatMessage(threats[0].type)
      };
    } else {
      // 安全なURL
      safetyData = { safe: true };
    }
    
    // 結果をキャッシュに保存
    const now = new Date();
    const expiresAt = new Date(now);
    
    // キャッシュ期間の設定
    if (safetyData.safe) {
      expiresAt.setDate(expiresAt.getDate() + 7); // 安全なURLは7日間
    } else {
      expiresAt.setDate(expiresAt.getDate() + 1); // 危険なURLは1日間
    }
    
    await db.collection('url_safety_cache').doc(urlHash).set({
      url,
      ...safetyData,
      checkedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: admin.firestore.Timestamp.fromDate(expiresAt)
    });
    
    return safetyData;
    
  } catch (error) {
    console.error('Error checking URL safety:', error);
    
    // エラー時は1時間キャッシュ
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setHours(expiresAt.getHours() + 1);
    
    await db.collection('url_safety_cache').doc(urlHash).set({
      url,
      safe: true,
      skipCheck: true,
      error: error.message,
      checkedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: admin.firestore.Timestamp.fromDate(expiresAt)
    }).catch(console.error);
    
    return { safe: true, skipCheck: true, error: error.message };
  }
}

// 脅威タイプに応じたメッセージを返す
function getThreatMessage(threatType) {
  const messages = {
    'MALWARE': 'このサイトには、デバイスに害を与える可能性のあるマルウェアが含まれている可能性があります。',
    'SOCIAL_ENGINEERING': 'このサイトは、パスワードや個人情報を盗もうとするフィッシングサイトの可能性があります。', 
    'UNWANTED_SOFTWARE': 'このサイトには、望ましくないソフトウェアが含まれている可能性があります。',
    'POTENTIALLY_HARMFUL_APPLICATION': 'このサイトには、デバイスに害を与える可能性のあるアプリケーションが含まれている可能性があります。'
  };
  
  return messages[threatType] || '安全でない可能性のあるサイトです。';
}

// Updated: 2025-06-08 - Added Google Safe Browsing API integration

// 定期実行: 統計情報の計算（1時間ごと）
exports.calculateHourlyStatistics = onSchedule({
  schedule: 'every 1 hours',
  region: 'asia-northeast1',
  memory: '1GB',
  timeoutSeconds: 540,
}, async (event) => {
  console.log('Starting hourly statistics calculation');
  
  try {
    const db = admin.firestore();
    const now = new Date();
    
    // 今日の開始時刻を計算（JST）
    // 現在のJST時刻を取得
    const jstNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
    // JST日付の年月日を取得
    const year = jstNow.getFullYear();
    const month = jstNow.getMonth();
    const date = jstNow.getDate();
    // UTC時刻として今日の0時0分0秒を作成（JSTは UTC+9）
    const todayJST = new Date(Date.UTC(year, month, date, -9, 0, 0, 0));
    
    // 共有スキャンのみを対象にする
    const scansQuery = db.collection('scanner_history')
      .where('isPublic', '==', true)
      .where('timestamp', '>=', todayJST);
    
    const scansSnapshot = await scansQuery.get();
    
    // ユーザーごとの統計を集計
    const userStats = {};
    let totalScans = 0;
    
    scansSnapshot.forEach(doc => {
      const data = doc.data();
      const userId = data.anonymousUserId;
      
      if (userId) {
        if (!userStats[userId]) {
          userStats[userId] = 0;
        }
        userStats[userId]++;
        totalScans++;
      }
    });
    
    // バッチ処理で統計情報を更新
    const batch = db.batch();
    
    // 各ユーザーの統計を更新
    Object.entries(userStats).forEach(([userId, count]) => {
      const userStatsRef = db.collection('user_statistics').doc(userId);
      batch.set(userStatsRef, {
        daily: { 
          total: count,
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        }
      }, { merge: true });
    });
    
    // グローバル統計を更新
    const globalStatsRef = db.collection('global_statistics').doc('totals');
    batch.set(globalStatsRef, {
      daily: {
        total: totalScans,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });
    
    await batch.commit();
    
    console.log(`Hourly statistics updated: ${Object.keys(userStats).length} users, ${totalScans} total scans`);
    
    // ランキングを計算
    await calculateDailyRankings(userStats);
    
  } catch (error) {
    console.error('Error calculating hourly statistics:', error);
    throw error;
  }
});

// 定期実行: 日次統計情報のリセットと月次・年次統計の計算（毎日0時）
exports.calculateDailyStatistics = onSchedule({
  schedule: 'every day 00:00',
  region: 'asia-northeast1',
  timeZone: 'Asia/Tokyo',
  memory: '2GB',
  timeoutSeconds: 540,
}, async (event) => {
  console.log('Starting daily statistics calculation');
  
  try {
    const db = admin.firestore();
    const now = new Date();
    
    // 今月の開始日を計算
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // 今年の開始日を計算
    const thisYearStart = new Date(now.getFullYear(), 0, 1);
    
    // 月次統計を計算
    const monthlyStats = await calculatePeriodStatistics(db, thisMonthStart);
    
    // 年次統計を計算
    const yearlyStats = await calculatePeriodStatistics(db, thisYearStart);
    
    // バッチ処理で統計情報を更新
    const batch = db.batch();
    
    // 各ユーザーの月次・年次統計を更新
    const allUserIds = new Set([...Object.keys(monthlyStats.userStats), ...Object.keys(yearlyStats.userStats)]);
    
    allUserIds.forEach(userId => {
      const userStatsRef = db.collection('user_statistics').doc(userId);
      const updateData = {};
      
      if (monthlyStats.userStats[userId]) {
        updateData.monthly = {
          total: monthlyStats.userStats[userId],
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        };
      }
      
      if (yearlyStats.userStats[userId]) {
        updateData.yearly = {
          total: yearlyStats.userStats[userId],
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        };
      }
      
      batch.set(userStatsRef, updateData, { merge: true });
    });
    
    // グローバル統計を更新
    const globalStatsRef = db.collection('global_statistics').doc('totals');
    batch.set(globalStatsRef, {
      monthly: {
        total: monthlyStats.total,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      },
      yearly: {
        total: yearlyStats.total,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });
    
    await batch.commit();
    
    console.log('Daily statistics calculation completed');
    
    // 月次・年次ランキングを計算
    await calculateMonthlyRankings(monthlyStats.userStats);
    await calculateYearlyRankings(yearlyStats.userStats);
    
    // 前日のランキングを保存（翌日の比較用）
    await savePreviousRankings(db);
    
  } catch (error) {
    console.error('Error calculating daily statistics:', error);
    throw error;
  }
});

// 期間統計を計算するヘルパー関数
async function calculatePeriodStatistics(db, startDate) {
  const scansQuery = db.collection('scanner_history')
    .where('isPublic', '==', true)
    .where('timestamp', '>=', startDate);
  
  const scansSnapshot = await scansQuery.get();
  
  const userStats = {};
  let total = 0;
  
  scansSnapshot.forEach(doc => {
    const data = doc.data();
    const userId = data.anonymousUserId;
    
    if (userId) {
      if (!userStats[userId]) {
        userStats[userId] = 0;
      }
      userStats[userId]++;
      total++;
    }
  });
  
  return { userStats, total };
}

// 日次ランキングを計算
async function calculateDailyRankings(userStats) {
  const db = admin.firestore();
  const rankings = Object.entries(userStats)
    .sort(([, a], [, b]) => b - a)
    .map(([userId, count], index) => ({
      userId,
      count,
      rank: index + 1
    }));
  
  const batch = db.batch();
  
  rankings.forEach(({ userId, rank }) => {
    const rankingRef = db.collection('user_rankings').doc(userId);
    batch.set(rankingRef, {
      daily: {
        rank,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });
  });
  
  await batch.commit();
}

// 月次ランキングを計算
async function calculateMonthlyRankings(userStats) {
  const db = admin.firestore();
  const rankings = Object.entries(userStats)
    .sort(([, a], [, b]) => b - a)
    .map(([userId, count], index) => ({
      userId,
      count,
      rank: index + 1
    }));
  
  const batch = db.batch();
  
  rankings.forEach(({ userId, rank }) => {
    const rankingRef = db.collection('user_rankings').doc(userId);
    batch.set(rankingRef, {
      monthly: {
        rank,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });
  });
  
  await batch.commit();
}

// 年次ランキングを計算
async function calculateYearlyRankings(userStats) {
  const db = admin.firestore();
  const rankings = Object.entries(userStats)
    .sort(([, a], [, b]) => b - a)
    .map(([userId, count], index) => ({
      userId,
      count,
      rank: index + 1
    }));
  
  const batch = db.batch();
  
  rankings.forEach(({ userId, rank }) => {
    const rankingRef = db.collection('user_rankings').doc(userId);
    batch.set(rankingRef, {
      yearly: {
        rank,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });
  });
  
  await batch.commit();
}

// 前日のランキングを保存
async function savePreviousRankings(db) {
  const rankingsSnapshot = await db.collection('user_rankings').get();
  const batch = db.batch();
  
  rankingsSnapshot.forEach(doc => {
    const data = doc.data();
    const updateData = {};
    
    if (data.daily?.rank) {
      updateData['daily.previousRank'] = data.daily.rank;
    }
    if (data.monthly?.rank) {
      updateData['monthly.previousRank'] = data.monthly.rank;
    }
    if (data.yearly?.rank) {
      updateData['yearly.previousRank'] = data.yearly.rank;
    }
    
    if (Object.keys(updateData).length > 0) {
      batch.update(doc.ref, updateData);
    }
  });
  
  await batch.commit();
}

// 手動トリガー: 既存データの移行
exports.migrateUrlMasters = onCall({
  region: 'asia-northeast1',
  cors: true,
  memory: '2GB',
  timeoutSeconds: 540,
}, async (request) => {
  console.log('Starting URL masters migration...');
  
  const db = admin.firestore();
  let processedCount = 0;
  
  try {
    // Step 1: すべてのurl_mastersドキュメントのscanCountをリセット
    console.log('Step 1: Resetting all url_masters scan counts...');
    const urlMastersSnapshot = await db.collection('url_masters').get();
    let resetBatch = db.batch();
    let batchCount = 0;
    
    for (const doc of urlMastersSnapshot.docs) {
      resetBatch.update(doc.ref, { scanCount: 0 });
      batchCount++;
      
      // Firestoreのバッチ制限（500）に達したらコミット
      if (batchCount === 500) {
        await resetBatch.commit();
        resetBatch = db.batch(); // 新しいバッチを作成
        batchCount = 0;
      }
    }
    
    if (batchCount > 0) {
      await resetBatch.commit();
    }
    
    console.log(`Reset ${urlMastersSnapshot.size} url_masters documents`);
    
    // Step 2: すべてのスキャン履歴を処理して正しいカウントを再計算
    console.log('Step 2: Recalculating scan counts based on final URLs...');
    
    const allScansSnapshot = await db.collection('scanner_history').get();
    console.log(`Found ${allScansSnapshot.size} total scans to process`);
    
    // 最終URLごとにカウントを集計
    const urlCounts = new Map();
    const redirectMap = new Map(); // 元URL -> 最終URLのマッピング
    
    allScansSnapshot.forEach(doc => {
      const data = doc.data();
      const content = data.content || data.normalizedContent;
      const finalUrl = data.finalUrl || content;
      
      if (!content) return;
      
      // 正規化
      const normalizedContent = normalizeURL(content);
      const normalizedFinalUrl = normalizeURL(finalUrl);
      
      // カウントを増やすのは最終URLのみ
      const countKey = normalizedFinalUrl;
      urlCounts.set(countKey, (urlCounts.get(countKey) || 0) + 1);
      
      // リダイレクトマッピングを記録
      if (normalizedContent !== normalizedFinalUrl) {
        redirectMap.set(normalizedContent, normalizedFinalUrl);
      }
    });
    
    console.log(`Found ${urlCounts.size} unique final URLs`);
    console.log(`Found ${redirectMap.size} redirects`);
    
    // Step 3: url_mastersを更新
    let updateBatch = db.batch();
    batchCount = 0;
    
    // 最終URLのカウントを更新
    for (const [url, count] of urlCounts) {
      const urlHash = crypto.createHash('sha256').update(url).digest('hex');
      const urlRef = db.collection('url_masters').doc(urlHash);
      
      updateBatch.set(urlRef, {
        content: url,
        normalizedContent: url,
        scanCount: count,
        lastUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      
      batchCount++;
      processedCount++;
      
      if (batchCount === 500) {
        await updateBatch.commit();
        updateBatch = db.batch(); // 新しいバッチを作成
        batchCount = 0;
      }
    }
    
    // リダイレクト元URLの情報を更新
    for (const [originalUrl, finalUrl] of redirectMap) {
      const originalHash = crypto.createHash('sha256').update(originalUrl).digest('hex');
      const originalRef = db.collection('url_masters').doc(originalHash);
      
      updateBatch.set(originalRef, {
        content: originalUrl,
        normalizedContent: originalUrl,
        scanCount: 0, // リダイレクト元は常に0
        redirectsTo: finalUrl,
        isRedirect: true,
        lastUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      
      // 最終URLにリダイレクト元を記録
      const finalHash = crypto.createHash('sha256').update(finalUrl).digest('hex');
      const finalRef = db.collection('url_masters').doc(finalHash);
      updateBatch.update(finalRef, {
        redirectSources: admin.firestore.FieldValue.arrayUnion(originalUrl)
      });
      
      batchCount += 2;
      
      if (batchCount >= 499) {
        await updateBatch.commit();
        updateBatch = db.batch(); // 新しいバッチを作成
        batchCount = 0;
      }
    }
    
    if (batchCount > 0) {
      await updateBatch.commit();
    }
    
    console.log(`Migration completed. Processed ${processedCount} URLs`);
    
    return { 
      success: true, 
      processedCount: processedCount,
      uniqueFinalUrls: urlCounts.size,
      redirects: redirectMap.size,
      totalDocuments: allScansSnapshot.size
    };
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
});

// 手動トリガー: 統計情報を初期化（テスト用）
exports.initializeStatistics = onCall({
  region: 'asia-northeast1',
  cors: true,
  memory: '1GB',
  enforceAppCheck: true, // App Checkを追加
}, async (request) => {
  console.log('Manually initializing statistics');
  
  try {
    const db = admin.firestore();
    const now = new Date();
    
    // 今日の開始時刻を計算（JST）
    // 現在のJST時刻を取得
    const jstNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
    // JST日付の年月日を取得
    const year = jstNow.getFullYear();
    const month = jstNow.getMonth();
    const date = jstNow.getDate();
    // UTC時刻として今日の0時0分0秒を作成（JSTは UTC+9）
    const todayJST = new Date(Date.UTC(year, month, date, -9, 0, 0, 0));
    
    // 今月の開始日を計算
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // 今年の開始日を計算
    const thisYearStart = new Date(now.getFullYear(), 0, 1);
    
    // 日次統計
    const dailyQuery = db.collection('scanner_history')
      .where('isPublic', '==', true)
      .where('timestamp', '>=', todayJST);
    
    const dailySnapshot = await dailyQuery.get();
    
    // ユーザーごとの日次統計を集計
    const dailyUserStats = {};
    let dailyTotal = 0;
    
    dailySnapshot.forEach(doc => {
      const data = doc.data();
      const userId = data.anonymousUserId;
      
      if (userId) {
        if (!dailyUserStats[userId]) {
          dailyUserStats[userId] = 0;
        }
        dailyUserStats[userId]++;
        dailyTotal++;
      }
    });
    
    // 月次統計を計算
    const monthlyStats = await calculatePeriodStatistics(db, thisMonthStart);
    
    // 年次統計を計算
    const yearlyStats = await calculatePeriodStatistics(db, thisYearStart);
    
    // バッチ処理で統計情報を更新
    const batch = db.batch();
    
    // 各ユーザーの統計を更新
    const allUserIds = new Set([
      ...Object.keys(dailyUserStats),
      ...Object.keys(monthlyStats.userStats),
      ...Object.keys(yearlyStats.userStats)
    ]);
    
    allUserIds.forEach(userId => {
      const userStatsRef = db.collection('user_statistics').doc(userId);
      const updateData = {};
      
      if (dailyUserStats[userId]) {
        updateData.daily = {
          total: dailyUserStats[userId],
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        };
      }
      
      if (monthlyStats.userStats[userId]) {
        updateData.monthly = {
          total: monthlyStats.userStats[userId],
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        };
      }
      
      if (yearlyStats.userStats[userId]) {
        updateData.yearly = {
          total: yearlyStats.userStats[userId],
          lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        };
      }
      
      batch.set(userStatsRef, updateData, { merge: true });
    });
    
    // グローバル統計を更新
    const globalStatsRef = db.collection('global_statistics').doc('totals');
    batch.set(globalStatsRef, {
      daily: {
        total: dailyTotal,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      },
      monthly: {
        total: monthlyStats.total,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      },
      yearly: {
        total: yearlyStats.total,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });
    
    await batch.commit();
    
    console.log('Statistics initialization completed');
    
    // ランキングを計算
    await calculateDailyRankings(dailyUserStats);
    await calculateMonthlyRankings(monthlyStats.userStats);
    await calculateYearlyRankings(yearlyStats.userStats);
    
    return {
      success: true,
      message: 'Statistics initialized successfully',
      stats: {
        daily: { users: Object.keys(dailyUserStats).length, total: dailyTotal },
        monthly: { users: Object.keys(monthlyStats.userStats).length, total: monthlyStats.total },
        yearly: { users: Object.keys(yearlyStats.userStats).length, total: yearlyStats.total }
      }
    };
    
  } catch (error) {
    console.error('Error initializing statistics:', error);
    throw error;
  }
});

// すべての履歴を削除
async function handleDeleteAllHistory(data) {
  const { anonymousUserId } = data;
  
  if (!anonymousUserId) {
    throw new Error('User ID is required');
  }
  
  const db = admin.firestore();
  const batch = db.batch();
  
  try {
    // ユーザーのすべての履歴を取得
    const historySnapshot = await db.collection('scanner_history')
      .where('anonymousUserId', '==', anonymousUserId)
      .get();
    
    if (historySnapshot.empty) {
      return { success: true, deletedCount: 0 };
    }
    
    // バッチ削除
    historySnapshot.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    
    return { 
      success: true, 
      deletedCount: historySnapshot.size 
    };
  } catch (error) {
    console.error('Error deleting all history:', error);
    throw error;
  }
}

// URLの統計情報を取得（最適化版）
async function handleGetUrlStatistics(data) {
  const { url } = data;
  
  if (!url) {
    throw new Error('URL is required');
  }
  
  const db = admin.firestore();
  const normalizedUrl = normalizeURL(url);
  
  console.log('handleGetUrlStatistics - Original URL:', url);
  console.log('handleGetUrlStatistics - Normalized URL:', normalizedUrl);
  
  try {
    // URLのハッシュを生成
    const crypto = require('crypto');
    const urlHash = crypto.createHash('sha256').update(normalizedUrl).digest('hex');
    
    // まず、url_statisticsコレクションから統計情報を取得
    const statsDoc = await db.collection('url_statistics').doc(urlHash).get();
    
    if (statsDoc.exists) {
      const statsData = statsDoc.data();
      console.log('handleGetUrlStatistics - Found pre-calculated statistics');
      
      // locationCountsを配列形式に変換
      const locationBreakdown = statsData.locationCounts 
        ? Object.values(statsData.locationCounts).sort((a, b) => b.count - a.count)
        : [];
      
      return {
        totalScans: statsData.totalScans || 0,
        uniqueUsers: statsData.uniqueUserCount || 0,
        genderBreakdown: statsData.genderBreakdown || {},
        ageGroupBreakdown: statsData.ageGroupBreakdown || {},
        locationBreakdown: locationBreakdown,
        firstScan: statsData.firstScan?.toDate?.()?.toISOString() || null,
        lastScan: statsData.lastScan?.toDate?.()?.toISOString() || null
      };
    }
    
    console.log('handleGetUrlStatistics - No pre-calculated statistics found, calculating...');
    
    // url_mastersから基本情報を取得
    const urlMasterDoc = await db.collection('url_masters').doc(urlHash).get();
    
    console.log('handleGetUrlStatistics - URL hash:', urlHash);
    console.log('handleGetUrlStatistics - URL master exists:', urlMasterDoc.exists);
    
    if (!urlMasterDoc.exists) {
      console.log('handleGetUrlStatistics - No url_master document found');
      return {
        totalScans: 0,
        uniqueUsers: 0,
        genderBreakdown: {},
        ageGroupBreakdown: {},
        locationBreakdown: [],
        firstScan: null,
        lastScan: null
      };
    }
    
    // scanner_historyから詳細な統計を取得
    // 注意: 古いデータは'content'フィールド、新しいデータは'normalizedUrl'フィールドを使用
    // また、URLが共有されている場合は、url_mastersの情報を使用
    
    // まず、url_mastersからリダイレクト情報を確認
    const urlMasterData = urlMasterDoc.data();
    console.log('handleGetUrlStatistics - URL master data:', urlMasterData);
    
    // URLのバリエーションを生成
    const urlVariations = new Set([normalizedUrl]);
    if (normalizedUrl.endsWith('/')) {
      urlVariations.add(normalizedUrl.slice(0, -1));
    } else {
      urlVariations.add(normalizedUrl + '/');
    }
    
    // 元のURLも追加
    urlVariations.add(url);
    
    // リダイレクト元のURLも追加
    if (urlMasterData.redirectSources) {
      urlMasterData.redirectSources.forEach(source => urlVariations.add(source));
    }
    
    console.log('handleGetUrlStatistics - URL variations:', Array.from(urlVariations));
    
    // すべてのバリエーションで検索
    let allHistoryDocs = [];
    for (const urlVariant of urlVariations) {
      // normalizedUrlフィールドで検索
      const snapshot1 = await db.collection('scanner_history')
        .where('normalizedUrl', '==', urlVariant)
        .get();
      snapshot1.forEach(doc => allHistoryDocs.push(doc));
      
      // contentフィールドで検索
      const snapshot2 = await db.collection('scanner_history')
        .where('content', '==', urlVariant)
        .get();
      snapshot2.forEach(doc => allHistoryDocs.push(doc));
    }
    
    // 重複を除去
    const uniqueDocIds = new Set();
    const historyDocs = allHistoryDocs.filter(doc => {
      if (uniqueDocIds.has(doc.id)) return false;
      uniqueDocIds.add(doc.id);
      return true;
    });
    
    console.log('handleGetUrlStatistics - Total unique history documents found:', historyDocs.length);
    
    if (historyDocs.length === 0) {
      // 履歴がない場合でも、url_mastersの情報を返す
      return {
        totalScans: urlMasterData.scanCount || 0,
        uniqueUsers: 0,
        genderBreakdown: {},
        ageGroupBreakdown: {},
        locationBreakdown: [],
        firstScan: urlMasterData.firstScannedAt?.toDate?.()?.toISOString() || null,
        lastScan: urlMasterData.lastScannedAt?.toDate?.()?.toISOString() || null
      };
    }
    
    // 統計データの集計
    const uniqueUsersSet = new Set();
    const genderCounts = {};
    const ageGroupCounts = {};
    const locationCounts = {};
    let firstScanTime = null;
    let lastScanTime = null;
    
    historyDocs.forEach(doc => {
      const data = doc.data();
      
      // ユニークユーザー
      if (data.anonymousUserId) {
        uniqueUsersSet.add(data.anonymousUserId);
      }
      
      // 性別集計
      if (data.gender) {
        const genderLabel = data.gender === 'male' ? '男性' : 
                           data.gender === 'female' ? '女性' : 
                           'その他';
        genderCounts[genderLabel] = (genderCounts[genderLabel] || 0) + 1;
      }
      
      // 年代集計
      if (data.birthYear) {
        const currentYear = new Date().getFullYear();
        const age = currentYear - data.birthYear;
        const ageGroup = age < 20 ? '10代' : 
                        age < 30 ? '20代' : 
                        age < 40 ? '30代' : 
                        age < 50 ? '40代' : 
                        age < 60 ? '50代' : 
                        '60代以上';
        ageGroupCounts[ageGroup] = (ageGroupCounts[ageGroup] || 0) + 1;
      }
      
      // エリア集計
      if (data.location) {
        const locationKey = data.location.city || data.location.region || '不明';
        if (!locationCounts[locationKey]) {
          locationCounts[locationKey] = {
            city: data.location.city,
            region: data.location.region,
            count: 0
          };
        }
        locationCounts[locationKey].count++;
      }
      
      // スキャン時刻
      const scanTime = data.scannedAt?.toDate?.() || data.scannedAt;
      if (scanTime) {
        if (!firstScanTime || scanTime < firstScanTime) {
          firstScanTime = scanTime;
        }
        if (!lastScanTime || scanTime > lastScanTime) {
          lastScanTime = scanTime;
        }
      }
    });
    
    // エリア情報をソートして配列に変換
    const locationBreakdown = Object.values(locationCounts)
      .sort((a, b) => b.count - a.count);
    
    return {
      totalScans: historyDocs.length,
      uniqueUsers: uniqueUsersSet.size,
      genderBreakdown: genderCounts,
      ageGroupBreakdown: ageGroupCounts,
      locationBreakdown: locationBreakdown,
      firstScan: firstScanTime?.toISOString() || null,
      lastScan: lastScanTime?.toISOString() || null
    };
    
  } catch (error) {
    console.error('Error getting URL statistics:', error);
    throw error;
  }
}

// 管理者認証チェック
async function handleCheckAdminAuth(data, request) {
  const userId = request.auth?.uid || data.userId || data.anonymousUserId;
  const isAdmin = await checkAdminAuth(userId, db);
  
  return { isAdmin };
}

// 管理者ダッシュボードデータ取得
async function handleGetAdminDashboard(data, request) {
  const userId = request.auth?.uid || data.userId || data.anonymousUserId;
  
  // 管理者認証チェック
  const isAdmin = await checkAdminAuth(userId, db);
  if (!isAdmin) {
    throw new Error('Unauthorized: Admin access required');
  }
  
  try {
    const dashboardData = await getAdminDashboard(data, db);
    return { success: true, data: dashboardData };
  } catch (error) {
    console.error('Error getting admin dashboard:', error);
    throw error;
  }
}

// 管理者データエクスポート
async function handleExportAdminData(data, request) {
  const userId = request.auth?.uid || data.userId || data.anonymousUserId;
  
  // 管理者認証チェック
  const isAdmin = await checkAdminAuth(userId, db);
  if (!isAdmin) {
    throw new Error('Unauthorized: Admin access required');
  }
  
  try {
    const exportData = await exportAdminData(data, db);
    return { success: true, data: exportData };
  } catch (error) {
    console.error('Error exporting admin data:', error);
    throw error;
  }
}

// Updated: 2025-12-08 - Added statistics calculation functions