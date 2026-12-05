/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://apexhq.space',
  generateRobotsTxt: true,
  // the practice platform (account pages) is not part of the public site map
  exclude: [
    '/problems',
    '/problem',
    '/arena',
    '/arena/*',
    '/dashboard',
    '/leaderboard',
    '/success',
    '/demo-success',
    '/icon.svg',
  ],
};
