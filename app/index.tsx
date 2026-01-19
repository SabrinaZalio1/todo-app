import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Link } from 'expo-router';
import { loadTasks, saveTasks } from '@/utils/storage';
import { Task } from '@/types/task';


export default function HomeScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Cargar tareas al montar el componente
  useEffect(() => {
    loadTasksFromStorage();
  }, []);

  // Cargar tareas del storage
  const loadTasksFromStorage = async () => {
    const loadedTasks = await loadTasks();
    setTasks(loadedTasks);
  };

  // Refrescar (pull to refresh)
  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasksFromStorage();
    setRefreshing(false);
  };

  // Marcar tarea como completada/incompleta
  const toggleTaskComplete = async (taskId: string) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          completed: !task.completed,
          completedAt: ! task.completed ? new Date().toISOString() : undefined
        };
      }
      return task;
    });
    
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
  };

  // Eliminar tarea
  const deleteTask = (taskId: string, taskTitle: string) => {
    Alert.alert(
      'Eliminar tarea',
      `¿Estás seguro de eliminar "${taskTitle}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress:  async () => {
            const updatedTasks = tasks.filter(task => task.id !== taskId);
            setTasks(updatedTasks);
            await saveTasks(updatedTasks);
          }
        }
      ]
    );
  };

  // Renderizar cada tarea
// Renderizar cada tarea
const renderTask = ({ item }: { item: Task }) => (
  <View style={styles.taskCard}>
    {/* Checkbox */}
    <TouchableOpacity 
      style={styles.checkbox}
      onPress={() => toggleTaskComplete(item.id)}
    >
      <View style={[
        styles.checkboxInner,
        item.completed && styles.checkboxChecked
      ]}>
        {item.completed && <Text style={styles.checkmark}>✓</Text>}
      </View>
    </TouchableOpacity>

    {/* Contenido */}
    <View style={styles.taskContent}>
      <Text style={[
        styles.taskTitle,
        item.completed && styles.taskTitleCompleted
      ]}>
        {item.title}
      </Text>
      {item.description ?  (
        <Text style={styles.taskDescription} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}
      <Text style={styles.taskDate}>
        {new Date(item.createdAt).toLocaleDateString('es-ES')}
      </Text>
    </View>

    {/* Botones de acción */}
    <View style={styles.actionButtons}>
      {/* Botón editar */}
      <Link href={`/edit-task?id=${item.id}`} asChild>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>✏️</Text>
        </TouchableOpacity>
      </Link>

      {/* Botón eliminar */}
      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={() => deleteTask(item. id, item.title)}
      >
        <Text style={styles.deleteButtonText}>🗑️</Text>
      </TouchableOpacity>
    </View>
  </View>
);

  // Calcular estadísticas
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <View style={styles.container}>
      {/* Header con estadísticas */}
      <View style={styles.header}>
        <Text style={styles.title}>📝 Mis Tareas</Text>
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{pendingTasks}</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, styles.statCompleted]}>{completedTasks}</Text>
            <Text style={styles. statLabel}>Completadas</Text>
          </View>
        </View>
      </View>

      {/* Lista de tareas */}
      {totalTasks === 0 ? (
        <View style={styles. emptyContainer}>
          <Text style={styles.emptyText}>📋</Text>
          <Text style={styles.emptyTitle}>No hay tareas</Text>
          <Text style={styles.emptySubtitle}>Toca el botón + para agregar una</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}

      {/* Botón flotante para agregar */}
      <Link href="/add-task" asChild>
        <TouchableOpacity style={styles.fab}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:  '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  stats: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ff9500',
  },
  statCompleted: {
    color: '#34c759',
  },
  statLabel: {
    fontSize:  12,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 20,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity:  0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner:  {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#34c759',
    borderColor:  '#34c759',
  },
  checkmark: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  taskDate:  {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color:  '#666',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom:  20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007aff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width:  0, height: 4 },
    shadowOpacity:  0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
  },
    
  actionButtons: {
    flexDirection:  'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    fontSize: 20,
  },
});