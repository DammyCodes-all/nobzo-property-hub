// babel-preset-expo is the standard Expo preset (SDK 58 template ships
// without a babel.config.js and relies on the transformer default; this
// config pins it explicitly because pnpm does not hoist the preset).
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
