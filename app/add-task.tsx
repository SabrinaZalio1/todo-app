import { 
    View, 
    Text, 
    StyleSheet, 
    TextInput, 
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Keyboard,
    TouchableWithoutFeedback,
    Alert
  } from 'react-native';
  import { useRouter } from 'expo-router';
  import { useState } from 'react';
  import { Task } from '../types/task';
  import { loadTasks, saveTasks } from '../utils/storage';
  
  export default function AddTaskScreen() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);
  
    const handleSave = async () => {
      // Validar
      if (!title.trim()) {
        Alert.alert('Error', 'El título es obligatorio');
        return;
      }
  
      setSaving(true);
  
      try {
        // Crear nueva tarea
        const newTask:  Task = {
          id: Date.now().toString(),  // ID simple basado en timestamp
          title:  title.trim(),
          description: description.trim(),
          completed: false,
          createdAt:  new Date().toISOString(),
        };
  
        // Cargar tareas existentes
        const existingTasks = await loadTasks();
  
        // Agregar la nueva al inicio
        const updatedTasks = [newTask, ...existingTasks];
  
        // Guardar
        await saveTasks(updatedTasks);
  
        // Volver a la pantalla anterior
        router.back();
      } catch (error) {
        Alert.alert('Error', 'No se pudo guardar la tarea');
        console.error(error);
      } finally {
        setSaving(false);
      }
    };
  
    return (
      <KeyboardAvoidingView 
        style={styles.wrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView style={styles.scrollView}>
            <View style={styles. container}>
              {/* Header */}
              <View style={styles.header}>
                <TouchableOpacity 
                  style={styles.backButton}
                  onPress={() => router.back()}
                >
                  <Text style={styles.backButtonText}>← Cancelar</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Nueva Tarea</Text>
              </View>
  
              {/* Formulario */}
              <View style={styles.form}>
                {/* Título */}
                <Text style={styles.label}>Título *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: Comprar leche"
                  value={title}
                  onChangeText={setTitle}
                  maxLength={100}
                  returnKeyType="next"
                  autoFocus
                />
  
                {/* Descripción */}
                <Text style={styles.label}>Descripción (opcional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Agrega detalles sobre esta tarea..."
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={6}
                  maxLength={500}
                  textAlignVertical="top"
                  returnKeyType="done"
                />
  
                {/* Contador de caracteres */}
                <Text style={styles.charCount}>
                  {description.length}/500 caracteres
                </Text>
              </View>
  
              {/* Botón guardar */}
              <TouchableOpacity 
                style={[
                  styles.saveButton,
                  (! title.trim() || saving) && styles.saveButtonDisabled
                ]}
                onPress={handleSave}
                disabled={! title.trim() || saving}
              >
                <Text style={styles.saveButtonText}>
                  {saving ? 'Guardando...' : '✓ Guardar Tarea'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    );
  }
  
  const styles = StyleSheet.create({
    wrapper: {
      flex: 1,
      backgroundColor: '#f5f5f5',
    },
    scrollView: {
      flex: 1,
    },
    container: {
      flex: 1,
      padding:  20,
    },
    header: {
      marginTop: 50,
      marginBottom: 30,
    },
    backButton: {
      marginBottom: 20,
    },
    backButtonText: {
      fontSize: 16,
      color: '#007aff',
    },
    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#333',
    },
    form: {
      marginBottom: 30,
    },
    label: {
      fontSize: 16,
      fontWeight: '600',
      color: '#333',
      marginBottom: 8,
    },
    input:  {
      backgroundColor: '#fff',
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 12,
      padding: 15,
      fontSize: 16,
      marginBottom: 20,
    },
    textArea: {
      height: 120,
      textAlignVertical: 'top',
    },
    charCount: {
      fontSize: 12,
      color: '#999',
      textAlign: 'right',
      marginTop: -15,
      marginBottom: 20,
    },
    saveButton: {
      backgroundColor: '#34c759',
      padding: 18,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    saveButtonDisabled:  {
      backgroundColor: '#ccc',
      shadowOpacity: 0,
      elevation: 0,
    },
    saveButtonText: {
      color: '#fff',
      fontSize: 18,
      fontWeight: 'bold',
    },
  });