import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

export async function getToken(chave: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(chave) : null
  }
  return SecureStore.getItemAsync(chave)
}

export async function saveToken(chave: string, valor: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(chave, valor)
    }
    return
  }
  await SecureStore.setItemAsync(chave, valor)
}

export async function deleteToken(chave: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(chave)
    }
    return
  }
  await SecureStore.deleteItemAsync(chave)
}