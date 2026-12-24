import { Image, StyleSheet } from 'react-native';

export function AppLogo() {
  return (
    <Image
      accessibilityLabel="Check Me"
      resizeMode="contain"
      source={require('../../assets/images/check-me-logo.png')}
      style={styles.logo}
    />
  );
}

const styles = StyleSheet.create({ logo: { width: 112, height: 76 } });
