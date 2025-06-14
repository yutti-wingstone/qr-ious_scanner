// キリ番設定ファイル
// 番号、ラベル、絵文字、メッセージをカスタマイズできます

export const milestones = [
  {
    number: 10,
    label: '10番目',
    emoji: '🎯',
    title: 'キリ番達成！',
    message: 'おめでとうございます！\nあなたはこのURLを{label}にスキャンしました！'
  },
  {
    number: 100,
    label: '100番目',
    emoji: '💯',
    title: '100番達成！',
    message: 'すごい！記念すべき{label}のスキャンです！\n幸運な瞬間に立ち会えました！'
  },
  {
    number: 1000,
    label: '1,000番目',
    emoji: '🎊',
    title: '1000番記念！',
    message: 'なんと{label}のスキャン達成！\nこれは特別な瞬間です！'
  },
  {
    number: 10000,
    label: '10,000番目',
    emoji: '🎉',
    title: '10000番の栄誉！',
    message: '驚異的！{label}という節目に到達しました！\n歴史的な瞬間です！'
  },
  {
    number: 100000,
    label: '100,000番目',
    emoji: '🏆',
    title: '10万番の偉業！',
    message: '信じられない！{label}のスキャンを達成！\nあなたは伝説の一部となりました！'
  },
  {
    number: 1000000,
    label: '1,000,000番目',
    emoji: '👑',
    title: '100万番の王者！',
    message: '歴史的快挙！{label}のスキャンを達成！\nあなたはQRスキャンの王者です！'
  },
  // 以下、新しいキリ番を追加できます
  {
    number: 777,
    label: '777番目',
    emoji: '🎰',
    title: 'ラッキー７！',
    message: '超ラッキー！{label}のトリプルセブン！\n今日はきっと良いことがありますよ！'
  },
  {
    number: 12345,
    label: '12,345番目',
    emoji: '🌟',
    title: '連番達成！',
    message: '美しい連番{label}を達成！\nこんな偶然はめったにありません！'
  },
  {
    number: 50000,
    label: '50,000番目',
    emoji: '🎯',
    title: '5万番記念！',
    message: '節目の{label}に到達！\n素晴らしいタイミングです！'
  },
  {
    number: 123456,
    label: '123,456番目',
    emoji: '✨',
    title: '完璧な連番！',
    message: '奇跡的！{label}という完璧な連番！\nこれは運命的な出会いです！'
  },
  {
    number: 500000,
    label: '500,000番目',
    emoji: '🌈',
    title: '50万番の栄光！',
    message: '壮大な記録！{label}を達成！\nあなたの名前は永遠に刻まれます！'
  },
  {
    number: 999999,
    label: '999,999番目',
    emoji: '🔥',
    title: '100万番直前！',
    message: 'もう少しで100万番！{label}という特別な番号！\n次の人に栄光を譲る優しさに感謝！'
  }
]

// キリ番かどうかチェックする関数
export const checkMilestone = (number) => {
  return milestones.find(m => m.number === number) || null
}

// メッセージをフォーマットする関数（{label}を実際のラベルに置換）
export const formatMilestoneMessage = (milestone) => {
  return {
    ...milestone,
    message: milestone.message.replace(/{label}/g, milestone.label)
  }
}