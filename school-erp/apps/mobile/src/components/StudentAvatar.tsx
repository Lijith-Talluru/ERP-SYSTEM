import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

interface StudentAvatarProps {
  size?: number;
}

export function StudentAvatar({ size = 54 }: StudentAvatarProps) {
  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius: size * 0.3 }]}>
      <Image
        source={require('../../assets/student-avatar.jpg')}
        style={[styles.image, { borderRadius: size * 0.27 }]}
        resizeMode="cover"
      />
      <View style={styles.dot} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    padding: 2.5,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 5,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
