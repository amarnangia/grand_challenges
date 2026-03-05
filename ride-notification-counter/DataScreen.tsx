import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import Svg, { Line, Circle, Text as SvgText, Polyline } from 'react-native-svg';

interface RideData {
  id: string;
  name: string;
  actualCount: number;
  guessedCount: number;
  difference: number;
  timestamp: any;
}

export default function DataScreen() {
  const [rides, setRides] = useState<RideData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    try {
      const ridesQuery = query(collection(db, 'rides'), orderBy('timestamp', 'desc'));
      const querySnapshot = await getDocs(ridesQuery);
      
      const ridesData: RideData[] = [];
      querySnapshot.forEach((doc) => {
        ridesData.push({
          id: doc.id,
          ...doc.data()
        } as RideData);
      });
      
      setRides(ridesData);
    } catch (error) {
      console.error('Error fetching rides:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const calculateStats = () => {
    if (rides.length === 0) return { 
      avgDifference: 0, 
      avgAccuracy: 0, 
      totalRides: 0,
      totalActual: 0,
      totalDifference: 0,
      overallAccuracy: 0
    };
    
    const totalActual = rides.reduce((sum, ride) => sum + ride.actualCount, 0);
    const totalDifference = rides.reduce((sum, ride) => sum + ride.difference, 0);
    const avgDifference = totalDifference / rides.length;
    
    // Overall accuracy: 1 - (total difference / total actual)
    const overallAccuracy = totalActual > 0 
      ? (1 - (totalDifference / totalActual)) * 100
      : 0;
    
    // Calculate average accuracy per ride
    const avgAccuracy = rides.reduce((sum, ride) => {
      const accuracy = ride.actualCount > 0 
        ? 100 - (ride.difference / ride.actualCount * 100)
        : 0;
      return sum + accuracy;
    }, 0) / rides.length;
    
    return {
      avgDifference: avgDifference.toFixed(2),
      avgAccuracy: avgAccuracy.toFixed(1),
      totalRides: rides.length,
      totalActual,
      totalDifference,
      overallAccuracy: overallAccuracy.toFixed(1)
    };
  };

  const stats = calculateStats();

  // Render line graph
  const renderGraph = () => {
    if (rides.length === 0) return null;

    const width = Dimensions.get('window').width - 40;
    const height = 200;
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // Reverse rides for chronological order (oldest to newest)
    const chronologicalRides = [...rides].reverse();
    
    // Find max value for scaling
    const maxValue = Math.max(
      ...chronologicalRides.map(r => Math.max(r.actualCount, r.guessedCount))
    );

    // Calculate points for actual and guessed lines
    const actualPoints = chronologicalRides.map((ride, index) => {
      const x = padding + (index / (chronologicalRides.length - 1 || 1)) * graphWidth;
      const y = padding + graphHeight - (ride.actualCount / maxValue) * graphHeight;
      return `${x},${y}`;
    }).join(' ');

    const guessedPoints = chronologicalRides.map((ride, index) => {
      const x = padding + (index / (chronologicalRides.length - 1 || 1)) * graphWidth;
      const y = padding + graphHeight - (ride.guessedCount / maxValue) * graphHeight;
      return `${x},${y}`;
    }).join(' ');

    return (
      <View style={styles.graphContainer}>
        <Text style={styles.graphTitle}>Actual vs Guessed Count Over Time</Text>
        <Svg width={width} height={height}>
          {/* Axes */}
          <Line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="#666"
            strokeWidth="2"
          />
          <Line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#666"
            strokeWidth="2"
          />
          
          {/* Actual count line (blue) */}
          <Polyline
            points={actualPoints}
            fill="none"
            stroke="#007AFF"
            strokeWidth="3"
          />
          
          {/* Guessed count line (orange) */}
          <Polyline
            points={guessedPoints}
            fill="none"
            stroke="#FF9500"
            strokeWidth="3"
          />
          
          {/* Data points */}
          {chronologicalRides.map((ride, index) => {
            const x = padding + (index / (chronologicalRides.length - 1 || 1)) * graphWidth;
            const yActual = padding + graphHeight - (ride.actualCount / maxValue) * graphHeight;
            const yGuessed = padding + graphHeight - (ride.guessedCount / maxValue) * graphHeight;
            
            return (
              <React.Fragment key={ride.id}>
                <Circle cx={x} cy={yActual} r="4" fill="#007AFF" />
                <Circle cx={x} cy={yGuessed} r="4" fill="#FF9500" />
              </React.Fragment>
            );
          })}
          
          {/* Labels */}
          <SvgText
            x={padding - 10}
            y={padding - 10}
            fontSize="12"
            fill="#666"
          >
            {maxValue}
          </SvgText>
          <SvgText
            x={padding - 5}
            y={height - padding + 5}
            fontSize="12"
            fill="#666"
          >
            0
          </SvgText>
        </Svg>
        
        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#007AFF' }]} />
            <Text style={styles.legendText}>Actual Count</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: '#FF9500' }]} />
            <Text style={styles.legendText}>Guessed Count</Text>
          </View>
        </View>
      </View>
    );
  };

  // Group rides by person
  const groupRidesByPerson = () => {
    const grouped: { [key: string]: RideData[] } = {};
    
    rides.forEach(ride => {
      if (!grouped[ride.name]) {
        grouped[ride.name] = [];
      }
      grouped[ride.name].push(ride);
    });
    
    return grouped;
  };

  const ridesByPerson = groupRidesByPerson();

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading ride data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Statistics Header */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Overall Statistics</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.totalRides}</Text>
            <Text style={styles.statLabel}>Total Rides</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.totalActual}</Text>
            <Text style={styles.statLabel}>Total Alerts</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.totalDifference}</Text>
            <Text style={styles.statLabel}>Total Difference</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, styles.accuracyValue]}>{stats.overallAccuracy}%</Text>
            <Text style={styles.statLabel}>Overall Accuracy</Text>
            <Text style={styles.statFormula}>(1 - diff/actual)</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.avgDifference}</Text>
            <Text style={styles.statLabel}>Avg Difference</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.avgAccuracy}%</Text>
            <Text style={styles.statLabel}>Avg Accuracy</Text>
          </View>
        </View>
      </View>

      {/* Graph */}
      {renderGraph()}

      {/* Rides Grouped by Person */}
      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Rides by Person</Text>
        {rides.length === 0 ? (
          <Text style={styles.emptyText}>No rides yet. Complete a ride to see data here!</Text>
        ) : (
          Object.keys(ridesByPerson).map((personName) => {
            const personRides = ridesByPerson[personName];
            const personTotal = personRides.reduce((sum, r) => sum + r.actualCount, 0);
            const personDiff = personRides.reduce((sum, r) => sum + r.difference, 0);
            const personAccuracy = personTotal > 0 
              ? ((1 - (personDiff / personTotal)) * 100).toFixed(1)
              : '0.0';
            
            return (
              <View key={personName} style={styles.personSection}>
                {/* Person Header */}
                <View style={styles.personHeader}>
                  <Text style={styles.personName}>{personName}</Text>
                  <View style={styles.personSummary}>
                    <Text style={styles.personSummaryText}>
                      {personRides.length} rides • {personTotal} alerts • {personAccuracy}% accuracy
                    </Text>
                  </View>
                </View>
                
                {/* Person's Rides */}
                {personRides.map((ride, index) => (
                  <View key={ride.id} style={styles.rideCard}>
                    <View style={styles.rideHeader}>
                      <Text style={styles.rideLabel}>Ride #{personRides.length - index}</Text>
                      <Text style={styles.rideDate}>
                        {ride.timestamp?.toDate?.()?.toLocaleDateString() || 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.rideStats}>
                      <View style={styles.rideStatItem}>
                        <Text style={styles.rideStatLabel}>Actual</Text>
                        <Text style={styles.rideStatValue}>{ride.actualCount}</Text>
                      </View>
                      <View style={styles.rideStatItem}>
                        <Text style={styles.rideStatLabel}>Guessed</Text>
                        <Text style={styles.rideStatValue}>{ride.guessedCount}</Text>
                      </View>
                      <View style={styles.rideStatItem}>
                        <Text style={styles.rideStatLabel}>Difference</Text>
                        <Text style={[
                          styles.rideStatValue,
                          ride.difference === 0 ? styles.perfectScore : styles.errorScore
                        ]}>
                          {ride.difference}
                        </Text>
                      </View>
                      <View style={styles.rideStatItem}>
                        <Text style={styles.rideStatLabel}>Accuracy</Text>
                        <Text style={styles.rideStatValue}>
                          {ride.actualCount > 0 
                            ? (100 - (ride.difference / ride.actualCount * 100)).toFixed(0)
                            : 0}%
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  statFormula: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
    fontStyle: 'italic',
  },
  accuracyValue: {
    color: '#34C759',
  },
  graphContainer: {
    padding: 20,
    backgroundColor: '#fff',
  },
  graphTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
  },
  legendColor: {
    width: 20,
    height: 3,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  listContainer: {
    padding: 20,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20,
  },
  rideCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  rideName: {
    fontSize: 16,
    fontWeight: '600',
  },
  rideNumber: {
    fontSize: 14,
    color: '#666',
  },
  rideStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rideStatItem: {
    alignItems: 'center',
  },
  rideStatLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 3,
  },
  rideStatValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  perfectScore: {
    color: '#34C759',
  },
  errorScore: {
    color: '#FF3B30',
  },
  personSection: {
    marginBottom: 25,
  },
  personHeader: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  personName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  personSummary: {
    marginTop: 5,
  },
  personSummaryText: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.9,
  },
  rideLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  rideDate: {
    fontSize: 12,
    color: '#999',
  },
});
