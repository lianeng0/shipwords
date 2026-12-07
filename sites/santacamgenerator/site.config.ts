import { defineSite } from '@shipwords/core/site';

export default defineSite({
  id: 'santacamgen',
  name: 'SantaCamGenerator',
  url: 'https://santacamgenerator.com',
  locales: ['en'],
  defaultLocale: 'en',
  products: [
    {
      id: 'credits_30',
      kind: 'credits',
      name: '30 credits',
      price: { amount: 699, currency: 'usd' },
      credits: 30,
      expiresDays: null,
    },
    {
      id: 'credits_90',
      kind: 'credits',
      name: '90 credits',
      price: { amount: 1899, currency: 'usd' },
      credits: 90,
      expiresDays: null,
    },
    {
      id: 'credits_300',
      kind: 'credits',
      name: '300 credits',
      price: { amount: 5599, currency: 'usd' },
      credits: 300,
      expiresDays: null,
    },
  ],
  signup: { bonusCredits: 0, bonusExpiresDays: null, bonusPerIpDaily: 1 },
  guest: { dailyPerDevice: 0, dailyPerIp: 0, dailySiteBudget: 0, minRecaptchaScore: 0.5 },
  billing: { provider: 'stripe', automaticTax: false },
  analytics: { ga4: 'G-2JQHJ1EMHS' },
});
