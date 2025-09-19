import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const LoadingScreen: React.FC = () => {
  const { theme } = useTheme();
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.backgroundPrimary,
    },
  });

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.actionPrimary} />
    </View>
  );
};

export default LoadingScreen; 