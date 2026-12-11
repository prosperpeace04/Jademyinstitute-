import { neon } from '@neondatabase/serverless';
import { isAdmin } from '../lib/auth.js';

const clean = (v, max) => String(v || '').trim().slice(0, max);

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);

    if (req.method === 'GET') {
      const files = await sql`
        select id, subject, title, years, description, price
        from files order by subject, id`;
      return res.status(200).json({ files });
    }

    if (!isAdmin(req)) return res.status(401).json({ error: 'Please sign in as admin' });

    if (req.method === 'POST') {
      const b = req.body || {};
      const subject = clean(b.subject, 80);
      const title = clean(b.title, 80);
      const years = clean(b.years, 40);
      const description = clean(b.description, 300);
      const price = Number(b.price);
      if (!subject || !title || !years || !Number.isInteger(price) || price < 0) {
        return res.status(400).json({ error: 'Fill in the subject, title, years and a whole-number price' });
      }
      const rows = await sql`
        insert into files (subject, title, years, description, price)
        values (${subject}, ${title}, ${years}, ${description}, ${price})
        returning id`;
      return res.status(201).json({ id: rows[0].id });
    }

    if (req.method === 'DELETE') {
      const id = Number(req.query.id);
      if (!Number.isInteger(id)) return res.status(400).json({ error: 'Missing file id' });
      await sql`delete from files where id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error. Try again.' });
  }
}
