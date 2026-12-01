const { listResidents } = require('./_db');
module.exports = async (req, res) => {
  try {
    const residents = await listResidents();
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=60');
    res.status(200).json({ residents });
  } catch (e) {
    res.status(500).json({ error: 'Could not read residents.' });
  }
};
