import { WebcastPushConnection } from 'tiktok-live-connector';

export default async function handler(req, res) {
  const username = req.query.username?.replace('@','');
  if(!username) return res.status(400).json({error:'username kosong'});

  try {
    const conn = new WebcastPushConnection(username);
    await conn.connect();
    let teksGoody = null;
    conn.on('treasureBox', (data) => {
      teksGoody = data?.comment || data?.content || null;
    });
    await new Promise(r => setTimeout(r, 10000));
    await conn.disconnect();
    if(!teksGoody) return res.status(200).json({username, teks: null, info: 'Host live tapi Goody Bag tidak ketemu / belum ada yang aktif'});
    return res.status(200).json({ username, teks: teksGoody });
  } catch(e) {
    return res.status(500).json({ error: 'Gagal connect ke live @'+username+'. Pastikan host lagi LIVE. Pesan: '+e.message });
  }
}
