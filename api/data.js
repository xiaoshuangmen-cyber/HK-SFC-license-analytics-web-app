import { put, list, del } from '@vercel/blob';

const BLOB_PREFIX = 'sfc-data/';

function setNoCacheHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

export default async function handler(req, res) {
  setNoCacheHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const hasToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  if (req.method === 'GET') {
    if (!hasToken) {
      return res.status(200).json({
        configured: false,
        hasData: false
      });
    }

    try {
      const { blobs } = await list({ prefix: BLOB_PREFIX, limit: 50 });
      if (!blobs || blobs.length === 0) {
        return res.status(200).json({
          configured: true,
          hasData: false
        });
      }

      // 按上传时间倒序取最新的一份云端数据
      blobs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      const latestBlob = blobs[0];

      const dataRes = await fetch(latestBlob.url, { cache: 'no-store' });
      if (!dataRes.ok) {
        throw new Error(`读取云端数据失败 (HTTP ${dataRes.status})`);
      }

      const payload = await dataRes.json();
      if (!payload || !Array.isArray(payload.records)) {
        return res.status(200).json({
          configured: true,
          hasData: false
        });
      }

      return res.status(200).json({
        configured: true,
        hasData: true,
        meta: payload.meta || {
          filename: '云端已上传数据.xlsx',
          total: payload.records.length,
          lastUpdate: latestBlob.uploadedAt
        },
        records: payload.records
      });
    } catch (err) {
      console.error('[GET /api/data] Error:', err);
      return res.status(500).json({
        configured: true,
        hasData: false,
        error: err.message || '读取云端数据异常'
      });
    }
  }

  if (req.method === 'POST') {
    if (!hasToken) {
      return res.status(503).json({
        ok: false,
        configured: false,
        error: '云端存储尚未启用：请在 Vercel 项目控制台的 Storage 中创建并关联一个 Blob Store（Public）。'
      });
    }

    try {
      let body = req.body;
      if (typeof body === 'string') {
        body = JSON.parse(body);
      }

      if (!body || !Array.isArray(body.records) || body.records.length === 0) {
        return res.status(400).json({
          ok: false,
          error: '提交的数据格式无效或记录为空'
        });
      }

      // 精简并规范化记录字段
      const sanitizedRecords = body.records.map((r) => ({
        c: String(r.c || ''),
        en: String(r.en || ''),
        zh: String(r.zh || ''),
        u: String(r.u || ''),
        l: String(r.l || ''),
        d1: String(r.d1 || ''),
        d9: String(r.d9 || ''),
        df: String(r.df || ''),
        bk: r.bk ? 1 : 0,
        na: r.na ? 1 : 0,
        va: r.va ? 1 : 0,
        act: String(r.act || '')
      }));

      const meta = {
        filename: String((body.meta && body.meta.filename) || 'SFC_持牌公司名单.xlsx'),
        total: sanitizedRecords.length,
        lastUpdate: String((body.meta && body.meta.lastUpdate) || new Date().toISOString().slice(0, 16).replace('T', ' ')),
        uploadedAt: new Date().toISOString()
      };

      const jsonStr = JSON.stringify({ meta, records: sanitizedRecords });

      // 使用 addRandomSuffix: true 保证每次上传都有全新 URL，彻底避免 CDN 旧缓存
      const blob = await put(`${BLOB_PREFIX}latest.json`, jsonStr, {
        access: 'public',
        addRandomSuffix: true,
        contentType: 'application/json'
      });

      // 异步清理历史旧版本 Blob，保持存储空间整洁
      try {
        const { blobs } = await list({ prefix: BLOB_PREFIX, limit: 100 });
        const oldUrls = blobs
          .filter((b) => b.url !== blob.url)
          .map((b) => b.url);
        if (oldUrls.length > 0) {
          await del(oldUrls);
        }
      } catch (cleanupErr) {
        console.warn('[POST /api/data] Cleanup old blobs warning:', cleanupErr);
      }

      return res.status(200).json({
        ok: true,
        configured: true,
        meta,
        url: blob.url
      });
    } catch (err) {
      console.error('[POST /api/data] Error:', err);
      return res.status(500).json({
        ok: false,
        error: err.message || '保存云端数据失败'
      });
    }
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
