import React from 'react';
import { StatusBar } from 'expo-status-bar';
import CameraScreen from './src/screens/CameraScreens';

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <CameraScreen />
    </>
  );
}