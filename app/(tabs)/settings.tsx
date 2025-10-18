import React, { useState } from 'react';
import { ScrollView, Alert, Share, Platform } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useHabits } from '@/hooks/useHabits';
import * as Notifications from 'expo-notifications';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system/next';
import * as FileSystemLegacy from 'expo-file-system/legacy';
import { Download, Upload, Bell, Database } from 'lucide-react-native';

export default function SettingsPage() {
  const { exportData, importData } = useHabits();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setNotificationsEnabled(status === 'granted');
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please enable notifications in your device settings.');
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const fileName = `habits_backup_${new Date().toISOString().split('T')[0]}.json`;
      
      if (Platform.OS === 'web') {
        // For web, create a download link
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
      } else {
        // For native platforms using new FileSystem API
        const file = new File(Paths.cache, fileName);
        await file.write(data);
        
        await Share.share({
          url: file.uri,
          title: 'Export Habits Data',
        });
      }
      
      Alert.alert('Success', 'Data exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const fileUri = result.assets[0].uri;
        
        // Use legacy API to read the file content from URI
        const content = await FileSystemLegacy.readAsStringAsync(fileUri);
        
        await importData(content);
        Alert.alert('Success', 'Data imported successfully!');
      }
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert('Error', 'Failed to import data. Please check the file format.');
    }
  };

  return (
    <ScrollView className="flex-1 bg-background-50">
      <Box className="p-6">
        <Heading size="xl" className="mb-6">Settings</Heading>

        <Box className="bg-background-0 rounded-2xl p-6 mb-4">
          <Box className="flex-row items-center gap-2 mb-4">
            <Bell size={20} />
            <Heading size="md">Notifications</Heading>
          </Box>
          
          <Box className="flex-row justify-between items-center">
            <Box className="flex-1 pr-4">
              <Text className="text-typography-700 font-medium mb-1">
                Enable Notifications
              </Text>
              <Text size="sm" className="text-typography-500">
                Receive reminders for your habits
              </Text>
            </Box>
            <Switch
              value={notificationsEnabled}
              onValueChange={(val) => {
                if (val) requestNotificationPermissions();
                else setNotificationsEnabled(false);
              }}
            />
          </Box>
        </Box>

        <Box className="bg-background-0 rounded-2xl p-6 mb-4">
          <Box className="flex-row items-center gap-2 mb-4">
            <Database size={20} />
            <Heading size="md">Data Management</Heading>
          </Box>

          <Button variant="outline" className="mb-3" onPress={handleExport}>
            <Download size={20} />
            <ButtonText className="ml-2">Export Data</ButtonText>
          </Button>

          <Button variant="outline" onPress={handleImport}>
            <Upload size={20} />
            <ButtonText className="ml-2">Import Data</ButtonText>
          </Button>

          <Text size="sm" className="text-typography-500 mt-3">
            Export your habits and progress to backup or transfer to another device.
          </Text>
        </Box>
      </Box>
    </ScrollView>
  );
}
