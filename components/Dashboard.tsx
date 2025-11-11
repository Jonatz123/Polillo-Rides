import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  FlatList,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { bookingsService } from '../services/bookingsService';
import { ridersService } from '../services/ridersService';
import { passengersService } from '../services/passengersService';
import { Booking, Rider, Passenger, Admin } from '../lib/supabase';

export type ViewName = 'dashboard' | 'riders' | 'passengers' | 'bookings';

type DashboardProps = {
  admin: Admin;
  bookings: Booking[];
  riders: Rider[];
  passengers: Passenger[];
  setView: (view: ViewName) => void;
  navigateToRiderProfile: (riderId: string) => void;
  navigateToBooking: (bookingId: string) => void;
};

const StatCard: React.FC<{ title: string; value: string | number; icon?: React.ReactNode; borderColor?: string }> = ({ title, value, icon, borderColor }) => (
  <View style={[styles.statCard, borderColor ? { borderLeftColor: borderColor } : null]}>
    <View style={styles.statIcon}>{icon || <Text>•</Text>}</View>
    <View>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  </View>
);

const Dashboard: React.FC<DashboardProps> = ({ admin, bookings, riders, passengers, setView, navigateToRiderProfile, navigateToBooking }) => {
  const [statusFilter, setStatusFilter] = useState<string | 'All'>('All');
  const [rowLimit, setRowLimit] = useState<number | 'All'>(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [supabaseBookings, setSupabaseBookings] = useState<any[]>(bookings);
  const [supabaseRiders, setSupabaseRiders] = useState<any[]>(riders);
  const [supabasePassengers, setSupabasePassengers] = useState<any[]>(passengers);

  // Fetch data from Supabase on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [fetchedBookings, fetchedRiders, fetchedPassengers] = await Promise.all([
          bookingsService.getBookings(),
          ridersService.getRiders(),
          passengersService.getPassengers(),
        ]);

        setSupabaseBookings(fetchedBookings);
        setSupabaseRiders(fetchedRiders);
        setSupabasePassengers(fetchedPassengers);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // derive unique statuses from bookings
  const statuses = useMemo(() => {
    const s = new Set<string>(supabaseBookings.map(b => String(b.status)));
    return ['All', ...Array.from(s)];
  }, [supabaseBookings]);

  const totalRevenue = useMemo(() =>
    supabaseBookings
      .filter(b => String(b.status).toLowerCase() === 'completed')
      .reduce((sum, b) => sum + (b.fare || 0), 0),
    [supabaseBookings]
  );

  const activeRiders = useMemo(() => supabaseRiders.filter(r => r.status === 'Active').length, [supabaseRiders]);

  const recentBookings = useMemo(() => {
    const sortedAndFiltered = [...supabaseBookings]
      .filter(b => statusFilter === 'All' || String(b.status) === statusFilter)
      .sort((a, b) => {
        const da = typeof a.created_at === 'string' ? new Date(a.created_at) : a.created_at;
        const db = typeof b.created_at === 'string' ? new Date(b.created_at) : b.created_at;
        return db.getTime() - da.getTime();
      });

    if (rowLimit === 'All') return sortedAndFiltered;
    return sortedAndFiltered.slice(0, rowLimit as number);
  }, [supabaseBookings, statusFilter, rowLimit]);

  const activeRides = useMemo(() => {
    const activeStatuses = ['In Progress', 'For Confirmation', 'IN_PROGRESS', 'FOR_CONFIRMATION'];
    const activeRidesMap = new Map<string, { booking: any; rider: any; passenger: any }>();

    supabaseBookings
      .filter(b => activeStatuses.includes(String(b.status)) && b.rider_id)
      .forEach(b => {
        const rider = supabaseRiders.find(r => r.id === b.rider_id);
        const passenger = supabasePassengers.find(p => p.id === b.passenger_id);
        if (!rider || !passenger) return;

        const existing = activeRidesMap.get(rider.id);
        const created = typeof b.created_at === 'string' ? new Date(b.created_at) : b.created_at;

        if (!existing) {
          activeRidesMap.set(rider.id, { booking: b, rider, passenger });
        } else {
          const existingCreated = typeof existing.booking.created_at === 'string' ? new Date(existing.booking.created_at) : existing.booking.created_at;
          if (created.getTime() > existingCreated.getTime()) {
            activeRidesMap.set(rider.id, { booking: b, rider, passenger });
          }
        }
      });

    return Array.from(activeRidesMap.values()).sort((a, b) => {
      const da = typeof a.booking.created_at === 'string' ? new Date(a.booking.created_at) : a.booking.created_at;
      const db = typeof b.booking.created_at === 'string' ? new Date(b.booking.created_at) : b.booking.created_at;
      return db.getTime() - da.getTime();
    });
  }, [supabaseBookings, supabaseRiders, supabasePassengers]);

  const getPassenger = (id?: string | null) => supabasePassengers.find(p => p.id === id);
  const getRider = (id?: string | null) => id ? supabaseRiders.find(r => r.id === id) : null;

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      ) : (
        <>
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome back, {admin.name}!</Text>
        <Text style={styles.heading}>Dashboard</Text>
      </View>

      <View style={styles.grid}>
        <StatCard title="Total Revenue" value={`₱${totalRevenue.toFixed(2)}`} borderColor="#10b981" />
        <StatCard title="Total Bookings" value={supabaseBookings.length} borderColor="#3b82f6" />
        <TouchableOpacity style={{ width: '100%' }} onPress={() => setView('riders')}>
          <StatCard title="Active Riders" value={activeRiders} borderColor="#8b5cf6" />
        </TouchableOpacity>
        <TouchableOpacity style={{ width: '100%' }} onPress={() => setView('passengers')}>
          <StatCard title="Passengers" value={supabasePassengers.length} borderColor="#f59e0b" />
        </TouchableOpacity>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Active Rides</Text>
        {activeRides.length > 0 ? (
          activeRides.map(({ booking, rider, passenger }) => {
            const status = String(booking.status);
            return (
              <TouchableOpacity
                key={booking.id}
                style={styles.rideRow}
                onPress={() => navigateToBooking(booking.id)}
              >
                <TouchableOpacity
                  onPress={(e) => { /* stopPropagation not available - keep simple */ navigateToRiderProfile(rider.id); }}
                  style={styles.avatarButton}
                >
                  {rider.avatarUrl ? (
                    <Image source={{ uri: rider.avatarUrl }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}><Text>{rider.name?.[0] || '?'}</Text></View>
                  )}
                </TouchableOpacity>

                <View style={styles.rideInfo}>
                  <Text style={styles.rideName} numberOfLines={1}>{rider.name}</Text>
                  <Text style={styles.rideMeta} numberOfLines={1}>Passenger: {passenger.name}</Text>
                  <Text style={styles.rideMeta} numberOfLines={1}>Trip: {booking.pickupLocation} - {booking.dropoffLocation}</Text>
                </View>

                <View style={styles.rideRight}>
                  <View style={[styles.statusBadge, status.startsWith('In') ? styles.statusInProgress : styles.statusDefault]}>
                    <Text style={styles.statusText}>{status}</Text>
                  </View>
                  <Text style={styles.timeText}>{new Date(booking.createdAt).toLocaleString()}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.empty}><Text style={styles.emptyText}>No riders are currently on a ride.</Text></View>
        )}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.tableHeader}>
          <Text style={styles.sectionTitle}>Recent Bookings</Text>

          <View style={styles.controls}>
            <TouchableOpacity style={styles.controlButton} onPress={() => setRowLimit(prev => prev === 10 ? 'All' : 10)}>
              <Text style={styles.controlText}>{rowLimit === 'All' ? 'Show All' : `Show ${rowLimit}`}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlButton} onPress={() => setIsFilterOpen(true)}>
              <Text style={styles.controlText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginTop: 8 }}>
          {recentBookings.length === 0 ? (
            <View style={styles.empty}><Text style={styles.emptyText}>No bookings to display for the selected filter.</Text></View>
          ) : (
            <FlatList
              data={recentBookings}
              keyExtractor={(item) => item.id}
              renderItem={({ item: booking }) => {
                const passenger = getPassenger(booking.passengerId);
                const rider = getRider(booking.riderId || null);
                return (
                  <TouchableOpacity style={styles.bookingRow} onPress={() => navigateToBooking(booking.id)}>
                    <View style={styles.participant}>
                      {rider ? (
                        <>
                          {rider.avatarUrl ? <Image source={{ uri: rider.avatarUrl }} style={styles.smallAvatar} /> : <View style={styles.smallAvatarPlaceholder}><Text>{rider.name?.[0]}</Text></View>}
                          <View style={{ marginLeft: 8 }}>
                            <Text style={styles.participantName}>{rider.name}</Text>
                            <Text style={styles.participantSub}>Passenger: {passenger?.name || 'N/A'}</Text>
                          </View>
                        </>
                      ) : (
                        <>
                          {passenger?.avatarUrl ? <Image source={{ uri: passenger.avatarUrl }} style={styles.smallAvatar} /> : <View style={styles.smallAvatarPlaceholder}><Text>{passenger?.name?.[0]}</Text></View>}
                          <View style={{ marginLeft: 8 }}>
                            <Text style={styles.participantName}>{passenger?.name || 'N/A'}</Text>
                            <Text style={styles.participantSub}>Unassigned Rider</Text>
                          </View>
                        </>
                      )}
                    </View>

                    <View style={styles.tripInfo}>
                      <Text style={styles.tripText}>{booking.pickupLocation} → {booking.dropoffLocation}</Text>
                      <View style={[styles.statusBadgeSmall, styles.statusDefault]}
                        // style selection could be improved by mapping booking.status
                      >
                        <Text style={styles.statusTextSmall}>{booking.status}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </View>

      <Modal visible={isFilterOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filter by status</Text>
            <ScrollView>
              {statuses.map(s => (
                <TouchableOpacity key={s} style={styles.modalItem} onPress={() => { setStatusFilter(s as string); setIsFilterOpen(false); }}>
                  <Text style={[styles.modalItemText, statusFilter === s ? { fontWeight: '700' } : null]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalClose} onPress={() => setIsFilterOpen(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
        </>
      )}
    </ScrollView>
  );
};

export default React.memo(Dashboard);

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  header: { marginBottom: 12, alignItems: 'center' },
  welcome: { color: '#4b5563' },
  heading: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    borderLeftWidth: 6,
    marginBottom: 12,
  },
  statIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  statTitle: { fontSize: 12, color: '#6b7280' },
  statValue: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  sectionCard: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginTop: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  rideRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 10, marginBottom: 8, backgroundColor: '#fff' },
  avatarButton: { marginRight: 10 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  avatarPlaceholder: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  rideInfo: { flex: 1, minWidth: 0 },
  rideName: { fontWeight: '700', color: '#0f172a' },
  rideMeta: { color: '#6b7280', fontSize: 13 },
  rideRight: { alignItems: 'flex-end', marginLeft: 8 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, marginBottom: 6 },
  statusInProgress: { backgroundColor: '#bfdbfe' },
  statusDefault: { backgroundColor: '#e6e7e9' },
  statusText: { fontSize: 12, fontWeight: '700' },
  timeText: { fontSize: 12, color: '#6b7280' },
  empty: { padding: 16, alignItems: 'center' },
  emptyText: { color: '#6b7280' },
  tableHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center' },
  controlButton: { padding: 8, backgroundColor: '#eef2ff', borderRadius: 8, marginLeft: 8 },
  controlText: { color: '#3730a3' },
  bookingRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  participant: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  smallAvatar: { width: 40, height: 40, borderRadius: 20 },
  smallAvatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center' },
  participantName: { fontWeight: '700', color: '#0f172a' },
  participantSub: { color: '#6b7280', fontSize: 12 },
  tripInfo: { flex: 1, alignItems: 'flex-end' },
  tripText: { color: '#0f172a', fontWeight: '600' },
  statusBadgeSmall: { marginTop: 6, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, backgroundColor: '#e6e7e9' },
  statusTextSmall: { fontSize: 12, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '80%', backgroundColor: '#fff', borderRadius: 12, padding: 16, maxHeight: '70%' },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  modalItem: { paddingVertical: 10 },
  modalItemText: { fontSize: 16 },
  modalClose: { marginTop: 12, padding: 10, alignItems: 'center' },
  modalCloseText: { color: '#2563eb', fontWeight: '700' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 12, fontSize: 16, color: '#6b7280' },
});
