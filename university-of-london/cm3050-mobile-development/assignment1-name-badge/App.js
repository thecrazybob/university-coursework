import React from 'react';
import { StyleSheet, Text, View, SafeAreaView } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';

export default function App() {
  ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.welcomeText}>Hello</Text>
        <Text style={styles.subtitleText}>my name is</Text>
        <View style={styles.nameBox}>
          <Text style={styles.roleText}>Computer Science Student</Text>
          <Text style={styles.nameText}>Mohammed <Text style={styles.emoji}>💻</Text></Text>
          <Text style={styles.extraText}>University of London - Full Stack Engineer</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

// I have changed the theme/colors to a dark theme with custom colors that matches my IDE theme
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E2127', // dark theme
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  welcomeText: {
    fontSize: 90,
    textTransform: 'uppercase',
    fontWeight: 'bold',
    color: '#61AFEF', // Custom bright blue
    textAlign: 'center',
    textShadowColor: 'rgba(97, 175, 239, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitleText: {
    fontSize: 30,
    textTransform: 'uppercase',
    fontWeight: 'bold',
    color: '#98C379', // green
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 20,
  },
  nameBox: {
    width: '100%',
    height: '55%',
    backgroundColor: '#282C34', // dark bg
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3E4451',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  roleText: {
    fontSize: 16,
    color: '#C678DD', // purple
    marginBottom: 15,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  nameText: {
    fontSize: 60,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#E06C75', // pink/red
    letterSpacing: 1,
    marginBottom: 10,
  },
  emoji: {
    fontSize: 50,
  },
  extraText: {
    fontSize: 16,
    color: '#ABB2BF', // light gray
    fontWeight: '500',
    letterSpacing: 1,
  },
});
