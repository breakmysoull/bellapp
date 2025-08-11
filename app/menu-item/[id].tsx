import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Edit3, Plus, ChefHat, Utensils, Package, Users, Trash2 } from 'lucide-react-native';
import { useMenu } from '../../contexts/MenuContext';
import { useCustomAlert } from '../../components/CustomAlert';

interface Component {
  id: string;
  name: string;
  type: 'ingredient' | 'sauce' | 'utensil' | 'packaging';
  quantity: string;
  unit: string;
  notes?: string;
}

export default function MenuItemScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { menuItems, updateMenuItem, loading } = useMenu();
  const { showAlert, AlertComponent } = useCustomAlert();

  // Estados para edição
  const [editingItem, setEditingItem] = useState(false);
  const [editingComponent, setEditingComponent] = useState<Component | null>(null);
  const [addingComponent, setAddingComponent] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [componentToDelete, setComponentToDelete] = useState<Component | null>(null);

  // Estados para edição do item principal
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editServings, setEditServings] = useState('');

  // Estados para edição de componentes
  const [editComponentName, setEditComponentName] = useState('');
  const [editComponentQuantity, setEditComponentQuantity] = useState('');
  const [editComponentUnit, setEditComponentUnit] = useState('');
  const [editComponentType, setEditComponentType] = useState<Component['type']>('ingredient');

  // Buscar o item pelo ID no contexto
  const menuItem = menuItems.find(item => item.id === id);

  // Se não encontrou o item ou está carregando
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#111827" />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!menuItem) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#111827" />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Item não encontrado</Text>
          <TouchableOpacity 
            style={styles.backToMenuButton}
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={styles.backToMenuText}>Voltar ao Cardápio</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const getIcon = (type: Component['type']) => {
    switch (type) {
      case 'ingredient':
        return <ChefHat size={20} color="#10B981" />;
      case 'sauce':
        return <ChefHat size={20} color="#8B5CF6" />;
      case 'utensil':
        return <Utensils size={20} color="#3B82F6" />;
      case 'packaging':
        return <Package size={20} color="#F59E0B" />;
      default:
        return <View style={{ width: 20, height: 20 }} />;
    }
  };

  const getTypeTitle = (type: Component['type']) => {
    switch (type) {
      case 'ingredient':
        return 'Ingredientes';
      case 'sauce':
        return 'Molhos';
      case 'utensil':
        return 'Utensílios';
      case 'packaging':
        return 'Embalagens';
      default:
        return type;
    }
  };

  const groupedComponents = menuItem.components.reduce((groups, component) => {
    const key = component.type;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(component);
    return groups;
  }, {} as Record<string, Component[]>);

  // Função para iniciar edição do item principal
  const startEditingItem = () => {
    setEditName(menuItem.name);
    setEditDescription(menuItem.description || '');
    setEditServings(menuItem.servings.toString());
    setEditingItem(true);
  };

  // Função para salvar edição do item principal
  const saveItemEdit = async () => {
    if (!editName.trim()) {
      showAlert('Erro', 'O nome do item é obrigatório', 'error');
      return;
    }

    if (!editServings.trim() || isNaN(Number(editServings)) || Number(editServings) <= 0) {
      showAlert('Erro', 'Por favor, informe um número válido de porções', 'error');
      return;
    }

    try {
      await updateMenuItem(menuItem.id, {
        name: editName.trim(),
        description: editDescription.trim() || undefined,
        servings: Number(editServings),
      });
      
      setEditingItem(false);
      showAlert('Sucesso', 'Item atualizado com sucesso!', 'success');
    } catch {
      showAlert('Erro', 'Erro ao atualizar o item', 'error');
    }
  };

  // Função para iniciar edição de componente
  const startEditingComponent = (component: Component) => {
    setEditComponentName(component.name);
    setEditComponentQuantity(component.quantity);
    setEditComponentUnit(component.unit);
    setEditComponentType(component.type);
    setEditingComponent(component);
  };

  // Função para salvar edição de componente
  const saveComponentEdit = async () => {
    if (!editComponentName.trim()) {
      showAlert('Erro', 'O nome do componente é obrigatório', 'error');
      return;
    }

    if (!editingComponent) return;

    try {
      const updatedComponents = menuItem.components.map(comp => 
        comp.id === editingComponent.id 
          ? {
              ...comp,
              name: editComponentName.trim(),
              quantity: editComponentQuantity.trim() || '1',
              unit: editComponentUnit.trim() || 'unidade',
            }
          : comp
      );

      await updateMenuItem(menuItem.id, { components: updatedComponents });
      
      setEditingComponent(null);
      showAlert('Sucesso', 'Componente atualizado com sucesso!', 'success');
    } catch {
      showAlert('Erro', 'Erro ao atualizar o componente', 'error');
    }
  };

  // Função para adicionar novo componente
  const startAddingComponent = (type: Component['type']) => {
    setEditComponentName('');
    setEditComponentQuantity('');
    setEditComponentUnit('');
    setEditComponentType(type);
    setAddingComponent(true);
  };

  // Função para salvar novo componente
  const saveNewComponent = async () => {
    if (!editComponentName.trim()) {
      showAlert('Erro', 'O nome do componente é obrigatório', 'error');
      return;
    }

    try {
      const newComponent: Component = {
        id: Date.now().toString() + Math.random(),
        name: editComponentName.trim(),
        quantity: editComponentQuantity.trim() || '1',
        unit: editComponentUnit.trim() || 'unidade',
        type: editComponentType,
      };

      const updatedComponents = [...menuItem.components, newComponent];
      await updateMenuItem(menuItem.id, { components: updatedComponents });
      
      setAddingComponent(false);
      showAlert('Sucesso', 'Componente adicionado com sucesso!', 'success');
    } catch {
      showAlert('Erro', 'Erro ao adicionar o componente', 'error');
    }
  };

  // Função para confirmar exclusão de componente
  const confirmDeleteComponent = (component: Component) => {
    setComponentToDelete(component);
    setShowDeleteConfirm(true);
  };

  // Função para deletar componente
  const deleteComponent = async () => {
    if (!componentToDelete) return;

    try {
      const updatedComponents = menuItem.components.filter(
        comp => comp.id !== componentToDelete.id
      );
      
      await updateMenuItem(menuItem.id, { components: updatedComponents });
      
      setShowDeleteConfirm(false);
      setComponentToDelete(null);
      showAlert('Sucesso', 'Componente removido com sucesso!', 'success');
    } catch {
      showAlert('Erro', 'Erro ao remover o componente', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.editButton} onPress={startEditingItem}>
          <Edit3 size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{menuItem.name}</Text>
          
          <View style={styles.servingsInfo}>
            <Users size={16} color="#6B7280" />
            <Text style={styles.servingsText}>
              Rende {menuItem.servings} porções
            </Text>
          </View>
          
          {menuItem.description && (
            <Text style={styles.description}>{menuItem.description}</Text>
          )}
        </View>

        {Object.entries(groupedComponents).map(([type, components]) => (
          <View key={type} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{getTypeTitle(type as Component['type'])}</Text>
              <TouchableOpacity 
                style={styles.addComponentButton}
                onPress={() => startAddingComponent(type as Component['type'])}
              >
                <Plus size={16} color="#3B82F6" />
              </TouchableOpacity>
            </View>
            
            {components.map(component => (
              <View key={component.id} style={styles.componentCard}>
                <View style={styles.componentHeader}>
                  <View style={styles.componentInfo}>
                    {getIcon(component.type)}
                    <View style={styles.componentDetails}>
                      <Text style={styles.componentName}>{component.name}</Text>
                      {(component.quantity && component.unit) && (
                        <Text style={styles.componentQuantity}>
                          {component.quantity} {component.unit}
                        </Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.componentActions}>
                    <TouchableOpacity 
                      style={styles.editComponentButton}
                      onPress={() => startEditingComponent(component)}
                    >
                      <Edit3 size={16} color="#6B7280" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.deleteComponentButton}
                      onPress={() => confirmDeleteComponent(component)}
                    >
                      <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}
        
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Modal para editar item principal */}
      <Modal visible={editingItem} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setEditingItem(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Editar Item</Text>
            <TouchableOpacity onPress={saveItemEdit}>
              <Text style={styles.modalSave}>Salvar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome do item</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Nome do item"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Descrição (opcional)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Descrição do item"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Número de porções</Text>
              <TextInput
                style={styles.textInput}
                value={editServings}
                onChangeText={setEditServings}
                placeholder="Ex: 10"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Modal para editar/adicionar componente */}
      <Modal visible={!!editingComponent || addingComponent} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setEditingComponent(null);
              setAddingComponent(false);
            }}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingComponent ? 'Editar Componente' : 'Adicionar Componente'}
            </Text>
            <TouchableOpacity onPress={editingComponent ? saveComponentEdit : saveNewComponent}>
              <Text style={styles.modalSave}>Salvar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome do componente *</Text>
              <TextInput
                style={styles.textInput}
                value={editComponentName}
                onChangeText={setEditComponentName}
                placeholder="Nome do componente"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {addingComponent && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tipo de componente *</Text>
                <View style={styles.typeSelector}>
                  {(['ingredient', 'sauce', 'utensil', 'packaging'] as const).map(type => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        editComponentType === type && styles.typeOptionSelected
                      ]}
                      onPress={() => setEditComponentType(type)}
                    >
                      {getIcon(type)}
                      <Text style={[
                        styles.typeOptionText,
                        editComponentType === type && styles.typeOptionTextSelected
                      ]}>
                        {getTypeTitle(type)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Quantidade (opcional)</Text>
              <TextInput
                style={styles.textInput}
                value={editComponentQuantity}
                onChangeText={setEditComponentQuantity}
                placeholder="Ex: 10"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Unidade (opcional)</Text>
              <TextInput
                style={styles.textInput}
                value={editComponentUnit}
                onChangeText={setEditComponentUnit}
                placeholder="Ex: unidades, kg, ml"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Modal de confirmação de exclusão */}
      <Modal visible={showDeleteConfirm} animationType="fade" transparent={true}>
        <View style={styles.deleteModalOverlay}>
          <View style={styles.deleteModalContent}>
            <Text style={styles.deleteModalTitle}>Confirmar Exclusão</Text>
            <Text style={styles.deleteModalText}>
              Tem certeza que deseja remover o componente &quot;{componentToDelete?.name}&quot;?
            </Text>
            <Text style={styles.deleteModalWarning}>
              Esta ação não pode ser desfeita.
            </Text>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity 
                style={styles.deleteModalButtonCancel}
                onPress={() => setShowDeleteConfirm(false)}
              >
                <Text style={styles.deleteModalButtonTextCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.deleteModalButtonConfirm}
                onPress={deleteComponent}
              >
                <Text style={styles.deleteModalButtonTextConfirm}>Remover</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <AlertComponent />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  editButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  itemHeader: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  itemName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  servingsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  servingsText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  addComponentButton: {
    padding: 8,
  },
  componentCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  componentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  componentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  componentDetails: {
    flex: 1,
  },
  componentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  componentQuantity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  componentActions: {
    flexDirection: 'row',
    gap: 12,
  },
  editComponentButton: {
    padding: 8,
  },
  deleteComponentButton: {
    padding: 8,
  },
  componentNotes: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    marginTop: 8,
    marginLeft: 32,
  },
  bottomSpacing: {
    height: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    fontSize: 18,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  backToMenuButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  backToMenuText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 40 : 20, // SafeAreaView padding
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalCancel: {
    fontSize: 16,
    color: '#3B82F6',
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  modalSave: {
    fontSize: 16,
    color: '#3B82F6',
    fontWeight: '600',
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    minHeight: 80,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  deleteModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  deleteModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 25,
    width: '80%',
    alignItems: 'center',
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 15,
  },
  deleteModalText: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 20,
  },
  deleteModalWarning: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 25,
  },
  deleteModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  deleteModalButtonCancel: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  deleteModalButtonTextCancel: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteModalButtonConfirm: {
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  deleteModalButtonTextConfirm: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  typeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 8,
    marginTop: 10,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
  },
  typeOptionSelected: {
    backgroundColor: '#3B82F6',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  typeOptionText: {
    fontSize: 14,
    color: '#4B5563',
  },
  typeOptionTextSelected: {
    color: '#FFFFFF',
  },
});