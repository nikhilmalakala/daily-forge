module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Reanimated plugin must be listed last.
    // NativeWind alternative: add 'nativewind/babel' preset + tailwind config;
    // this project deliberately uses typed StyleSheet theme tokens instead
    // (see src/theme/tokens.ts) so runtime theme switching stays trivial.
    plugins: ['react-native-reanimated/plugin'],
  };
};
