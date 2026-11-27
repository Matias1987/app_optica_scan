import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Text } from 'react-native-paper';

export function Layout({ children }: PropsWithChildren) {
  const { bottom, left, right } = useSafeAreaInsets();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: 24, paddingBottom: bottom + 24, paddingLeft: left + 20, paddingRight: right + 20 }}
    >
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

export function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <Card mode="outlined">
      <Card.Title title={title} titleVariant="titleMedium" />
      <Card.Content style={styles.section}>{children}</Card.Content>
    </Card>
  );
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <Section title="No se pudo completar la acción">
      <Text accessibilityRole="alert">{message}</Text>
      {retry && <Button onPress={retry}>Reintentar</Button>}
    </Section>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', gap: 16 },
  section: { gap: 12 },
});
