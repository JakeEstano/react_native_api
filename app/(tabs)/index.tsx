import api from '@/api/axiosConfig';
import axios from 'axios';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type User = {
  id: number;
  name: string;
  email: string;
};

type UsersResponse = {
  success: boolean;
  users: User[];
};

const REFRESH_INTERVAL_MS = 5000;

const isServerOfflineError = (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  return !error.response;
};

export default function DashboardScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get<UsersResponse>('/api/users');
      setUsers(response.data.users ?? []);
      setIsOffline(false);
    } catch (error: any) {
      if (isServerOfflineError(error)) {
        setIsOffline(true);
      } else {
        Alert.alert('Unable to load users', error.response?.data?.error ?? 'Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchUsers();

      const refreshTimer = setInterval(() => {
        fetchUsers();
      }, REFRESH_INTERVAL_MS);

      return () => clearInterval(refreshTimer);
    }, [fetchUsers])
  );

  const handleLogout = () => {
    router.replace('/auth/login');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.header}>
        <Text selectable style={styles.welcomeText}>
          Welcome{params.name ? `, ${params.name}` : ''}!
        </Text>
        <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logout, pressed && styles.pressed]}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      <View style={styles.summaryCard}>
        <View>
          <Text style={styles.summaryLabel}>Total Registered Member</Text>
          <Text selectable style={styles.summaryNumber}>
            {loading ? '-' : users.length}
          </Text>
        </View>
        <View style={styles.liveBadge}>
          <Text style={[styles.liveDot, isOffline && styles.offlineDot]}>●</Text>
          <Text style={[styles.liveText, isOffline && styles.offlineText]}>
            {isOffline ? "You're Offline" : 'Live'}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Users List</Text>

      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={[styles.tableCell, styles.idCell, styles.headerText]}>ID</Text>
          <Text style={[styles.tableCell, styles.nameCell, styles.headerText]}>Name</Text>
          <Text style={[styles.tableCell, styles.emailCell, styles.headerText]}>Email</Text>
        </View>

        {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color="#2563eb" />
            <Text style={styles.loadingText}>Loading users...</Text>
          </View>
        ) : users.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {isOffline ? "You're Offline. Unable to reach the server." : 'No registered users yet.'}
            </Text>
          </View>
        ) : (
          users.map((user) => (
            <View key={user.id} style={styles.tableRow}>
              <Text selectable style={[styles.tableCell, styles.idCell]}>
                {user.id}
              </Text>
              <Text selectable numberOfLines={1} style={[styles.tableCell, styles.nameCell]}>
                {user.name}
              </Text>
              <Text selectable numberOfLines={1} style={[styles.tableCell, styles.emailCell]}>
                {user.email}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 18,
    backgroundColor: '#f3f7fb',
    padding: 20,
    paddingVertical: 36,
  },
  header: {
    width: '100%',
    maxWidth: 760,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  welcomeText: {
    flex: 1,
    color: '#111827',
    fontSize: 24,
    fontWeight: '800',
  },
  logout: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: '700',
  },
  summaryCard: {
    width: '100%',
    maxWidth: 760,
    minHeight: 118,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    padding: 18,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
  },
  summaryLabel: {
    color: '#526173',
    fontSize: 15,
    fontWeight: '600',
  },
  summaryNumber: {
    color: '#111827',
    fontSize: 36,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
    marginTop: 4,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#e9f8ef',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  liveDot: {
    color: '#16a34a',
    fontSize: 10,
  },
  liveText: {
    color: '#166534',
    fontSize: 13,
    fontWeight: '800',
  },
  offlineDot: {
    color: '#dc2626',
  },
  offlineText: {
    color: '#991b1b',
  },
  sectionTitle: {
    width: '100%',
    maxWidth: 760,
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
  },
  table: {
    width: '100%',
    maxWidth: 760,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#dbe3ee',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  tableRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#edf2f7',
  },
  tableHeader: {
    borderTopWidth: 0,
    backgroundColor: '#eef4fb',
  },
  tableCell: {
    color: '#1f2937',
    fontSize: 14,
    paddingHorizontal: 10,
  },
  idCell: {
    width: 56,
  },
  nameCell: {
    flex: 1,
  },
  emailCell: {
    flex: 1.35,
  },
  headerText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  loadingState: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#526173',
    fontWeight: '600',
  },
  emptyState: {
    minHeight: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#526173',
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.72,
  },
});
