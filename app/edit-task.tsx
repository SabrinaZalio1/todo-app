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
  import { useRouter, useLocalSearchParams } from 'expo-router';
  import { useState, useEffect } from 'react';
  import { loadTasks, saveTasks } from '../utils/storage';
  
  export default function EditTaskScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const taskId = params. id as string;
  
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
  
    // Cargar la tarea al montar
    useEffect(() => {
      loadTask();
    }, []);
  
    const loadTask = async () => {
      try {
        const tasks = await loadTasks();
        const task = tasks.find(t => t.id === taskId);
        
        if (task) {
          setTitle(task.title);
          setDescription(task.description || '');
        } else {
          Alert.alert('Error', 'Tarea no encontrada');
          router.back();
        }
      } catch (error) {
        Alert.alert('Error', 'No se pudo cargar la tarea');
        router.back();
      } finally {
        setLoading(false);
      }
    };
  
    const handleSave = async () => {
      // Validar
      if (!title.trim()) {
        Alert.alert('Error', 'El título es obligatorio');
        return;
      }
  
      setSaving(true);
  
      try {
        // Cargar tareas
        const tasks = await loadTasks();
  
        // Actualizar la tarea
        const updatedTasks = tasks.map(task => {
          if (task.id === taskId) {
            return {
              ...task,
              title:  title.trim(),
              description: description.trim(),
            };
          }
          return task;
        });
  
        // Guardar
        await saveTasks(updatedTasks);
  
        // Volver
        router.back();
      } catch (error) {
        Alert.alert('Error', 'No se pudo actualizar la tarea');
        console.error(error);
      } finally {
        setSaving(false);
      }
    };
  
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Cargando... </Text>
        </View>
      );
    }
  
    return (
      <KeyboardAvoidingView 
        style={styles.wrapper}
        behavior={Platform.OS === 'ios' ?  'padding' : 'height'}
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
                <Text style={styles.title}>Editar Tarea</Text>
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
                  {saving ? 'Guardando...' : '✓ Guardar Cambios'}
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
    loadingContainer: {
      flex:  1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f5f5f5',
    },
    loadingText: {
      fontSize: 16,
      color: '#666',
    },
    header: {
      marginTop: 50,
      marginBottom: 30,
    },
    backButton: {
      marginBottom:  20,
    },
    backButtonText: {
      fontSize: 16,
      color:  '#007aff',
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
      fontSize:  16,
      fontWeight:  '600',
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
      fontSize:  12,
      color: '#999',
      textAlign: 'right',
      marginTop:  -15,
      marginBottom:  20,
    },
    saveButton: {
      backgroundColor:  '#007aff',
      padding: 18,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor:  '#000',
      shadowOffset:  { width: 0, height:  2 },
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