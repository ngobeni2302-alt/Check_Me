import { notificationService } from '../services/notificationService';
import { Platform } from 'react-native';
export function useNotifications() { return { requestPermission: notificationService.requestPermission, supported: Platform.OS !== 'web' }; }
