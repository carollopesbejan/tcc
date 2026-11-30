import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  message: string;
  onRetry?: () => void;
};

/** Aviso exibido quando a API não responde, com botão para tentar de novo. */
export function ErrorBanner({ message, onRetry }: Props) {
  return (
    <View style={styles.banner}>
      <Text style={styles.title}>Sem conexão com o servidor</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry && (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>Tentar novamente</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: 'rgba(224,122,95,0.12)',
    borderColor: 'rgba(224,122,95,0.35)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  title: {
    color: '#E07A5F',
    fontSize: 13,
    fontWeight: '900',
  },
  message: {
    color: '#E8ECEF',
    fontSize: 12,
    lineHeight: 17,
  },
  button: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#E07A5F',
  },
  buttonText: {
    color: '#1C2833',
    fontSize: 12,
    fontWeight: '900',
  },
});
