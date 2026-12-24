// Adapter boundary for expo-notifications. The Expo module is not installed in this workspace.
export const notificationService = { async requestPermission() { return false; }, async schedule(_id: string, _title: string, _at: Date) { return null; }, async cancel(_id: string) {}, actions: ['DONE', 'STILL_DOING', 'CANCEL'] as const };
