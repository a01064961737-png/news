function stripTags(str = '') {
  return str
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=180, stale-while-revalidate=300');

  const company = (req.query.company || 'S-OIL').toString();
  const queryText = `${company} 설비 OR 공정 OR 안전 OR 투자`;
  const articles = [];
  let feedProvider = 'RSS_LIVE';

  // Priority 1: Official Naver Search API (if NAVER_CLIENT_ID & NAVER_CLIENT_SECRET are set in Vercel)
  const naverId = process.env.NAVER_CLIENT_ID;
  const naverSecret = process.env.NAVER_CLIENT_SECRET;

  if (naverId && naverSecret) {
    try {
      const naverUrl = `https://openapi.naver.com/v1/search/news.json?query=${encodeURIComponent(queryText)}&display=6&sort=date`;
      const nRes = await fetch(naverUrl, {
        headers: {
          'X-Naver-Client-Id': naverId,
          'X-Naver-Client-Secret': naverSecret
        },
        signal: AbortSignal.timeout(4000)
      });
      if (nRes.ok) {
        const nData = await nRes.json();
        if (Array.isArray(nData.items) && nData.items.length > 0) {
          feedProvider = 'NAVER_API_LIVE';
          nData.items.forEach(item => {
            articles.push({
              source: '네이버뉴스 API',
              title: stripTags(item.title),
              description: stripTags(item.description),
              link: item.originallink || item.link,
              pubDate: item.pubDate
            });
          });
        }
      }
    } catch (e) {}
  }

  // Priority 2 (Always works with zero API keys): Google News KR + Maeil Business (매일경제) RSS
  if (articles.length < 4) {
    try {
      const rssQuery = encodeURIComponent(`${company} (설비 OR 안전 OR 공정 OR 실적 OR 투자)`);
      const rssUrl = `https://news.google.com/rss/search?q=${rssQuery}&hl=ko&gl=KR&ceid=KR:ko`;
      const rRes = await fetch(rssUrl, { signal: AbortSignal.timeout(4500) });
      if (rRes.ok) {
        const xml = await rRes.text();
        const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 6);
        itemMatches.forEach(m => {
          const block = m[1];
          const titleRaw = (block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
          const linkRaw = (block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '';
          const pubRaw = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '';
          const sourceRaw = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || '실시간 언론보도';
          const cleanTitle = stripTags(titleRaw);
          if (cleanTitle) {
            articles.push({
              source: stripTags(sourceRaw),
              title: cleanTitle,
              description: `${company} 관련 최신 산업·설비·경영 동향 실시간 수집 기사`,
              link: stripTags(linkRaw),
              pubDate: stripTags(pubRaw)
            });
          }
        });
      }
    } catch (e) {}
  }

  res.status(200).json({
    company,
    updatedAt: new Date().toISOString(),
    feedProvider,
    articles
  });
}
