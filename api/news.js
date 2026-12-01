const { listPosts } = require('./_db');
module.exports = async (req, res) => {
  try {
    const posts = await listPosts();
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
    res.status(200).json({ posts });
  } catch (e) {
    res.status(500).json({ error: 'Could not read news.' });
  }
};
