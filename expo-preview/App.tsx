import { StatusBar } from 'expo-status-bar'
import { useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { WebView } from 'react-native-webview'

const DEFAULT_URL = 'http://localhost:8443'

export default function App() {
  const [urlInput, setUrlInput] = useState(DEFAULT_URL)
  const [activeUrl, setActiveUrl] = useState(DEFAULT_URL)

  const normalizedUrl = useMemo(() => {
    const value = activeUrl.trim()
    if (value.startsWith('http://') || value.startsWith('https://')) return value
    return `http://${value}`
  }, [activeUrl])

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.toolbar}>
        <Text style={styles.title}>ClubUnity Expo Preview</Text>
        <Text style={styles.helper}>
          Use your computer LAN IP, for example: http://192.168.1.25:8443
        </Text>

        <View style={styles.row}>
          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="http://192.168.x.x:8443"
            placeholderTextColor="#64748b"
            style={styles.input}
          />
          <Pressable
            onPress={() => setActiveUrl(urlInput)}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Load</Text>
          </Pressable>
        </View>
      </View>

      <WebView
        source={{ uri: normalizedUrl }}
        style={styles.webview}
        originWhitelist={['*']}
        startInLoadingState
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  toolbar: {
    paddingTop: 56,
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  helper: {
    marginTop: 4,
    fontSize: 12,
    color: '#475569',
  },
  row: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    paddingHorizontal: 12,
    fontSize: 14,
  },
  button: {
    minWidth: 72,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 14,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  webview: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
})
