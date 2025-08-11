import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, ChefHat, Utensils, Package, Save, Trash2 } from 'lucide-react-native';
import { useMenu } from '../../contexts/MenuContext';
import { useCustomAlert } from '../../components/CustomAlert';
import { LinearGradient } from 'expo-linear-gradient';

interface Component {
  id: string;
  name: string;
  type: 'ingredient' | 'sauce' | 'utensil' | 'packaging';
  quantity: string;
  unit: string;
  notes?: string;
}

const { width: screenWidth } = Dimensions.get('window');

export default function AddItemScreen() {
  const router = useRouter();
  const { showAlert, AlertComponent } = useCustomAlert();

  // Verify if context is available
  let addMenuItem: any = null;
  try {
    const menuContext = useMenu();
    addMenuItem = menuContext.addMenuItem;
  } catch (error) {
    console.error('Erro ao carregar contexto:', error);
  }

  const [name, setName] = useState('');
  const [servings, setServings] = useState('');
  const [ingredients, setIngredients] = useState<Component[]>([]);
  const [sauces, setSauces] = useState<Component[]>([]);
  const [utensils, setUtensils] = useState<Component[]>([]);
  const [packagings, setPackagings] = useState<Component[]>([]);
  const [saving, setSaving] = useState(false);

  const addComponent = (type: Component['type'], list: Component[], setList: React.Dispatch<React.SetStateAction<Component[]>>) => {
    setList([...list, { id: Date.now().toString(), name: '', type, quantity: '', unit: '', notes: '' }]);
  };

  const updateComponent = (list: Component[], setList: React.Dispatch<React.SetStateAction<Component[]>>, idx: number, field: 'name' | 'quantity' | 'unit' | 'notes', value: string) => {
    const updated = [...list];
    updated[idx][field] = value;
    setList(updated);
  };

  const removeComponent = (list: Component[], setList: React.Dispatch<React.SetStateAction<Component[]>>, idx: number) => {
    const updated = [...list];
    updated.splice(idx, 1);
    setList(updated);
  };

  const validateForm = () => {
          if (!name.trim()) {
        showAlert('Erro', 'Por favor, insira o nome do item.', 'error');
        return false;
      }
    
    // Servings é opcional, mas se preenchido deve ser válido
    if (servings.trim() && (isNaN(Number(servings)) || Number(servings) <= 0)) {
              showAlert('Erro', 'Por favor, insira um número válido de porções (maior que 0) ou deixe em branco.', 'error');
      return false;
    }
    
    // Verificar se há pelo menos um componente válido
    const allComponents = [...ingredients, ...sauces, ...utensils, ...packagings];
    
    // Validação mais flexível: apenas nome é obrigatório
    const validComponents = allComponents.filter(comp => comp.name.trim());
    
    if (validComponents.length === 0) {
              showAlert('Aviso', 'Adicione pelo menos um componente ao item (com nome preenchido).', 'warning');
      return false;
    }
    
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }
    
    // Filtrar apenas componentes válidos
    const allComponents = [
      ...ingredients.filter(comp => comp.name.trim()),
      ...sauces.filter(comp => comp.name.trim()),
      ...utensils.filter(comp => comp.name.trim()),
      ...packagings.filter(comp => comp.name.trim())
    ].map(comp => ({ 
      ...comp, 
      id: Date.now().toString() + Math.random(),
      quantity: comp.quantity.trim() || '1', // Default para 1 se vazio
      unit: comp.unit.trim() || 'unidade' // Default para 'unidade' se vazio
    }));
    
    if (allComponents.length === 0) {
              showAlert('Aviso', 'Adicione pelo menos um componente válido ao item.', 'warning');
      return;
    }
    
    if (!addMenuItem) {
              showAlert('Erro', 'Sistema de menu não disponível. Tente recarregar a página.', 'error');
      return;
    }
    
    // Confirmação simples que funciona no web
    const confirmar = window.confirm(
      `Deseja salvar o item "${name.trim() || ''}"?\n\nPorções: ${servings || '1 (padrão)'}\nComponentes: ${allComponents.length || 0}\n\nNota: Componentes sem quantidade/unidade usarão valores padrão.`
    );
    
    if (confirmar) {
      saveItem(allComponents);
    }
  };

  const saveItem = async (allComponents: Component[]) => {
    setSaving(true);
    
    try {
      const itemToSave = {
        name: name.trim(),
        servings: servings.trim() ? Number(servings) : 1, // Default para 1 se não especificado
        components: allComponents,
      };
      
      addMenuItem(itemToSave);
      
      showAlert(
        'Sucesso!',
        `Item "${name.trim() || ''}" adicionado ao cardápio com sucesso!\n\nTotal de componentes: ${allComponents.length || 0}`,
        'success',
        [
          {
            text: 'Ver Cardápio',
            onPress: () => {
              // Limpar formulário
              setName('');
              setServings('');
              setIngredients([]);
              setSauces([]);
              setUtensils([]);
              setPackagings([]);
              // Navegar para o cardápio
              router.push('/(tabs)');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Erro ao salvar item:', error);
              showAlert('Erro', 'Erro ao salvar o item. Tente novamente.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const getTypeIcon = (type: Component['type']) => {
    switch (type) {
      case 'ingredient':
        return <ChefHat size={20} color="#10B981" />;
      case 'sauce':
        return <Utensils size={20} color="#F59E0B" />;
      case 'utensil':
        return <Package size={20} color="#3B82F6" />;
      case 'packaging':
        return <Package size={20} color="#8B5CF6" />;
      default:
        return <ChefHat size={20} color="#6B7280" />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Adicionar Item</Text>
        <Text style={styles.headerSubtitle}>Crie novos itens para seu cardápio</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.mainCard}>
          <Text style={styles.sectionTitle}>Informações Básicas</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nome do item</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder="Ex: Sanduíche de Falafel"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Número de porções</Text>
            <TextInput
              style={styles.textInput}
              value={servings}
              onChangeText={setServings}
              placeholder="Ex: 10"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        {/* Ingredientes */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <ChefHat size={24} color="#10B981" />
              <Text style={styles.sectionTitle}>Ingredientes</Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => addComponent('ingredient', ingredients, setIngredients)}
            >
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {ingredients.map((comp, idx) => (
            <View key={comp.id} style={[styles.componentCard, { borderLeftColor: '#10B981' }]}>
              <View style={styles.componentHeader}>
                {getTypeIcon(comp.type)}
                <Text style={styles.componentTypeLabel}>Ingrediente</Text>
                <TouchableOpacity 
                  style={styles.removeButton}
                  onPress={() => removeComponent(ingredients, setIngredients, idx)}
                >
                  <Trash2 size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.componentInputs}>
                <TextInput
                  style={[styles.componentInput, { flex: 1 }]}
                  value={comp.name}
                  onChangeText={(value) => updateComponent(ingredients, setIngredients, idx, 'name', value)}
                  placeholder="Nome do ingrediente"
                  placeholderTextColor="#9CA3AF"
                />
                <View style={styles.quantityUnitRow}>
                  <TextInput
                    style={styles.quantityInput}
                    value={comp.quantity}
                    onChangeText={(value) => updateComponent(ingredients, setIngredients, idx, 'quantity', value)}
                    placeholder="Qtd"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <TextInput
                    style={styles.unitInput}
                    value={comp.unit}
                    onChangeText={(value) => updateComponent(ingredients, setIngredients, idx, 'unit', value)}
                    placeholder="Unidade"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Molhos */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Utensils size={24} color="#F59E0B" />
              <Text style={styles.sectionTitle}>Molhos</Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => addComponent('sauce', sauces, setSauces)}
            >
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {sauces.map((comp, idx) => (
            <View key={comp.id} style={[styles.componentCard, { borderLeftColor: '#F59E0B' }]}>
              <View style={styles.componentHeader}>
                {getTypeIcon(comp.type)}
                <Text style={styles.componentTypeLabel}>Molho</Text>
                <TouchableOpacity 
                  style={styles.removeButton}
                  onPress={() => removeComponent(sauces, setSauces, idx)}
                >
                  <Trash2 size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.componentInputs}>
                <TextInput
                  style={[styles.componentInput, { flex: 1 }]}
                  value={comp.name}
                  onChangeText={(value) => updateComponent(sauces, setSauces, idx, 'name', value)}
                  placeholder="Nome do molho"
                  placeholderTextColor="#9CA3AF"
                />
                <View style={styles.quantityUnitRow}>
                  <TextInput
                    style={styles.quantityInput}
                    value={comp.quantity}
                    onChangeText={(value) => updateComponent(sauces, setSauces, idx, 'quantity', value)}
                    placeholder="Qtd"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <TextInput
                    style={styles.unitInput}
                    value={comp.unit}
                    onChangeText={(value) => updateComponent(sauces, setSauces, idx, 'unit', value)}
                    placeholder="Unidade"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Utensílios */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Package size={24} color="#3B82F6" />
              <Text style={styles.sectionTitle}>Utensílios</Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => addComponent('utensil', utensils, setUtensils)}
            >
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {utensils.map((comp, idx) => (
            <View key={comp.id} style={[styles.componentCard, { borderLeftColor: '#3B82F6' }]}>
              <View style={styles.componentHeader}>
                {getTypeIcon(comp.type)}
                <Text style={styles.componentTypeLabel}>Utensílio</Text>
                <TouchableOpacity 
                  style={styles.removeButton}
                  onPress={() => removeComponent(utensils, setUtensils, idx)}
                >
                  <Trash2 size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.componentInputs}>
                <TextInput
                  style={[styles.componentInput, { flex: 1 }]}
                  value={comp.name}
                  onChangeText={(value) => updateComponent(utensils, setUtensils, idx, 'name', value)}
                  placeholder="Nome do utensílio"
                  placeholderTextColor="#9CA3AF"
                />
                <View style={styles.quantityUnitRow}>
                  <TextInput
                    style={styles.quantityInput}
                    value={comp.quantity}
                    onChangeText={(value) => updateComponent(utensils, setUtensils, idx, 'quantity', value)}
                    placeholder="Qtd"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <TextInput
                    style={styles.unitInput}
                    value={comp.unit}
                    onChangeText={(value) => updateComponent(utensils, setUtensils, idx, 'unit', value)}
                    placeholder="Unidade"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Embalagens */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Package size={24} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>Embalagens</Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => addComponent('packaging', packagings, setPackagings)}
            >
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {packagings.map((comp, idx) => (
            <View key={comp.id} style={[styles.componentCard, { borderLeftColor: '#8B5CF6' }]}>
              <View style={styles.componentHeader}>
                {getTypeIcon(comp.type)}
                <Text style={styles.componentTypeLabel}>Embalagem</Text>
                <TouchableOpacity 
                  style={styles.removeButton}
                  onPress={() => removeComponent(packagings, setPackagings, idx)}
                >
                  <Trash2 size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.componentInputs}>
                <TextInput
                  style={[styles.componentInput, { flex: 1 }]}
                  value={comp.name}
                  onChangeText={(value) => updateComponent(packagings, setPackagings, idx, 'name', value)}
                  placeholder="Nome da embalagem"
                  placeholderTextColor="#9CA3AF"
                />
                <View style={styles.quantityUnitRow}>
                  <TextInput
                    style={styles.quantityInput}
                    value={comp.quantity}
                    onChangeText={(value) => updateComponent(packagings, setPackagings, idx, 'quantity', value)}
                    placeholder="Qtd"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <TextInput
                    style={styles.unitInput}
                    value={comp.unit}
                    onChangeText={(value) => updateComponent(packagings, setPackagings, idx, 'unit', value)}
                    placeholder="Unidade"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <LinearGradient
            colors={saving ? ['#9CA3AF', '#6B7280'] : ['#10B981', '#059669']}
            style={styles.saveButtonGradient}
          >
            <Save size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>
              {saving ? 'Salvando...' : 'Salvar Item'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
      </ScrollView>
      <AlertComponent />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: screenWidth > 768 ? 28 : 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: screenWidth > 768 ? 16 : 14,
    color: '#6B7280',
    textAlign: 'center',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  sectionTitle: {
    fontSize: screenWidth > 768 ? 20 : 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: screenWidth > 768 ? 16 : 14,
    color: '#374151',
    marginBottom: 6,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: screenWidth > 768 ? 16 : 15,
    color: '#1F2937',
    fontWeight: '500',
  },
  addButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    minWidth: 100,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  componentCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  componentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    flexWrap: 'wrap',
    gap: 6,
  },
  componentTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 8,
    flex: 1,
  },
  removeButton: {
    padding: 4,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
  },
  componentInputs: {
    gap: 10,
  },
  componentInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
  },
  quantityUnitRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  quantityInput: {
    flex: 1,
    minWidth: screenWidth > 768 ? 80 : 70,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
    textAlign: 'center',
  },
  unitInput: {
    flex: 1,
    minWidth: screenWidth > 768 ? 80 : 70,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
    textAlign: 'center',
  },
  saveButton: {
    borderRadius: 16,
    marginTop: 20,
    marginBottom: 24,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  saveButtonDisabled: {
    shadowColor: '#9CA3AF',
    shadowOpacity: 0.2,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  bottomSpacing: {
    height: Platform.OS === 'ios' ? 80 : 80,
  },
}); 