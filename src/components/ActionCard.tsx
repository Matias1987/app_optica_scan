import { Card, List } from 'react-native-paper';

interface Props {
  title: string;
  detail: string;
  icon: string;
  onPress: () => void;
}

export function ActionCard({ title, detail, icon, onPress }: Props) {
  return (
    <Card mode="outlined" onPress={onPress} accessibilityRole="button">
      <List.Item
        title={title}
        description={detail}
        descriptionNumberOfLines={2}
        left={props => <List.Icon {...props} icon={icon} />}
        right={props => <List.Icon {...props} icon="chevron-right" />}
      />
    </Card>
  );
}
