import { notificationService } from '../services/notificationService';
export function useNotifications(){return {requestPermission:notificationService.requestPermission,supported:false};}
