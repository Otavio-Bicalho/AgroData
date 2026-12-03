require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  externalTradeApiUrl: process.env.EXTERNAL_TRADE_API_URL || '',
  externalFxApiUrl: process.env.EXTERNAL_FX_API_URL || ''
};
