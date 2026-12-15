const { WebcastPushConnection } = require('tiktok-live-connector');
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const username = req.query.username;
  if (!username) return res.json({ teks: null, error: 'no username' });
  let tiktokLiveConnection = new WebcastPushConnection(username, { enableExtendedGiftInfo: true });
  let found = null;
  try {
    tiktokLiveConnection.on('envelope', (data) => {
      try {
        if (data?.treasureBoxUser) {
          let detail = data.treasureBoxUser;
          let teks = detail?.treasureBoxData?.displayText || detail?.displayText || '';
          if (teks) found = teks;
        }
        if (!found) {
          let str = JSON.stringify(data);
          if (str.includes('FFFC') || str.includes('envelope')) found = str.slice(0, 2000);
        }
      } catch(e){}
    });
    await tiktokLiveConnection.connect();
    for (let i = 0; i < 15; i++) {
      if (found) break;
      await new Promise(r => setTimeout(r, 1000));
    }
    tiktokLiveConnection.disconnect();
    return res.json({ teks: found, username });
  } catch (e) {
    try { tiktokLiveConnection.disconnect(); } catch(_){}
    return res.json({ teks: null, error: e.message || 'connect failed', username });
  }
};
