import { neon } from '@neondatabase/serverless';
import { del } from '@vercel/blob';
import { isAdmin } from '../lib/auth.js';
import { SUBJECTS, PRICE_PER_SUBJECT } from '../lib/config.js';

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);

    if (req.method === 'GET') {
      const rows = await sql`select subject, name from subject_files order by subject, name`;
      const by = {};
      for (const r of rows) (by[r.subject] = by[r.subject] || []).push(r.name);
      const out = {
        price: PRICE_PER_SUBJECT,
        subjects: SUBJECTS.map((name) => ({ name, files: by[name] || [] })),
      };
      if (req.query.all === '1' && isAdmin(req)) {
        out.admin = await sql`select id, subject, name from subject_files order by subject, id`;
      }
      return res.status(200).json(out);
    }

    if (!isAdmin(req)) return res.status(401).json({ error: 'Please sign in as admin' });

    if (req.method === 'POST') {
      const b = req.body || {};
      const subject = String(b.subject || '');
      const files = Array.isArray(b.files) ? b.files.slice(0, 100) : [];
      if (!SUBJECTS.includes(subject) || files.length === 0) {
        return res.status(400).json({ error: 'Choose a subject and at least one file' });
      }
      let added = 0;
      for (const f of files) {
        const name = String((f && f.name) || '').trim().slice(0, 200);
        const path = String((f && f.pathname) || '');
        const size = Number(f && f.size) || 0;
        if (!name || !path.startsWith('past-questions/')) continue;
        await sql`
          insert into subject_files (subject, name, blob_path, size_bytes)
          values (${subject}, ${name}, ${path}, ${size})`;
        added++;
      }
      return res.status(201).json({ added });
    }

    if (req.method === 'DELETE') {
      const id = Number(req.query.id);
      if (!Number.isInteger(id)) return res.status(400).json({ error: 'Missing file id' });
      const rows = await sql`delete from subject_files where id = ${id} returning blob_path`;
      if (rows[0]) {
        try {
          await del(rows[0].blob_path);
        } catch (e) {
          console.error('Could not remove the stored file', e);
        }
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error. Try again.' });
  }
}
