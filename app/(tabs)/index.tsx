import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Plus, LogOut, ChefHat, Utensils, Package, Search, Trash2 } from 'lucide-react-native';
import { useMenu } from '../../contexts/MenuContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomAlert } from '../../components/CustomAlert';

interface Component {
  type: 'ingredient' | 'sauce' | 'utensil' | 'packaging';
}

interface MenuItem {
  id: string;
  name: string;
  components: Component[];
  servings: number;
  description?: string;
}

export default function MenuScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const { menuItems, loading, deleteMenuItem } = useMenu();
  const { logout } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  // Estados para remoção de item
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);

  const handleLogout = async () => {
    showAlert(
      'Sair',
      'Tem certeza que deseja sair?',
      'warning',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('📝 MenuScreen: Iniciando logout');
              await logout();
              console.log('📝 MenuScreen: Logout executado com sucesso');
              // Forçar navegação para login na web
              if (Platform.OS === 'web') {
                window.location.href = '/login';
              }
            } catch (error) {
              console.error('📝 MenuScreen: Erro no logout:', error);
              showAlert('Erro', 'Erro ao fazer logout', 'error');
            }
          },
        },
      ]
    );
  };

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const getIcon = (type: Component['type']) => {
    switch (type) {
      case 'ingredient':
        return <ChefHat size={16} color="#10B981" />;
      case 'sauce':
        return <ChefHat size={16} color="#F59E0B" />;
      case 'utensil':
        return <Utensils size={16} color="#3B82F6" />;
      case 'packaging':
        return <Package size={16} color="#F59E0B" />;
      default:
        return <View style={{ width: 16, height: 16 }} />;
    }
  };

  // Função para confirmar exclusão de item
  const confirmDeleteItem = (item: MenuItem) => {
    setItemToDelete(item);
    setShowDeleteModal(true);
  };

  // Função para deletar item
  const deleteItem = async () => {
    if (!itemToDelete) return;

    try {
      await deleteMenuItem(itemToDelete.id);
      setShowDeleteModal(false);
      setItemToDelete(null);
      showAlert('Sucesso', 'Item removido com sucesso!', 'success');
    } catch (error) {
      showAlert('Erro', 'Erro ao remover o item', 'error');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Cardápio</Text>
          <Text style={styles.subtitle}>Carregando...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.title}>Cardápio</Text>
              <Text style={styles.subtitle}>
                {menuItems.length} itens cadastrados
              </Text>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <LogOut size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar item do cardápio..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {filteredItems.map(item => (
            <View key={item.id} style={styles.menuCardContainer}>
              <Link href={`/menu-item/${item.id}`} asChild>
                <TouchableOpacity style={styles.menuCard}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.servings}>{item.servings} porções</Text>
                  </View>
                  
                  <View style={styles.componentsPreview}>
                    {item.components.slice(0, 3).map(component => (
                      <View key={component.id} style={styles.componentPreview}>
                        {getIcon(component.type)}
                        <Text style={styles.componentName}>{component.name}</Text>
                      </View>
                    ))}
                    {item.components.length > 3 && (
                      <Text style={styles.moreComponents}>
                        +{item.components.length - 3} mais
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              </Link>
              
              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={() => confirmDeleteItem(item)}
              >
                <Trash2 size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
          
          <View style={styles.bottomSpacing} />
        </ScrollView>

        <TouchableOpacity 
          style={styles.fab}
          onPress={() => router.push('/(tabs)/add-item')}
        >
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Modal de confirmação de exclusão */}
      <Modal visible={showDeleteModal} animationType="fade" transparent={true}>
        <View style={styles.deleteModalOverlay}>
          <View style={styles.deleteModalContent}>
            <Text style={styles.deleteModalTitle}>Confirmar Exclusão</Text>
            <Text style={styles.deleteModalText}>
              Tem certeza que deseja remover o item &quot;{itemToDelete?.name}&quot;?
            </Text>
            <Text style={styles.deleteModalWarning}>
              Esta ação não pode ser desfeita e removerá o item de todos os eventos.
            </Text>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity 
                style={styles.deleteModalButtonCancel}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.deleteModalButtonTextCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.deleteModalButtonConfirm}
                onPress={deleteItem}
              >
                <Text style={styles.deleteModalButtonTextConfirm}>Remover</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      <AlertComponent />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    position: 'relative', // Garante posicionamento relativo para elementos absolutos
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  logoutButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16, // Aumentado de 12 para 16 para dar mais espaço
    paddingBottom: 20, // Adicionado padding bottom específico
    zIndex: 1,
  },
  menuCardContainer: {
    position: 'relative', // Para posicionar o botão de exclusão
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32, // Aumentado de 28 para 32 para dar ainda mais espaço
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 20, // Aumentado de 16 para 20 para dar ainda mais espaço
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    marginRight: 0,
    flexShrink: 1,
  },
  servings: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
    flexShrink: 0,
    minWidth: 110, // Aumentado de 100 para 110 para garantir espaço para "porções"
    textAlign: 'right',
  },
  componentsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  componentPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  componentName: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  moreComponents: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
    alignSelf: 'center',
  },
  deleteButton: {
    position: 'absolute',
    top: 10, // Ajustado para ficar acima do card
    right: 10, // Ajustado para ficar à direita do card
    padding: 8,
    zIndex: 1, // Garante que o botão fique acima do card
  },
  bottomSpacing: {
    height: 5, // Reduzido para ser consistente com o novo padding de 10
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: Platform.OS === 'ios' ? 80 : 80, // Ajustado para a nova altura do tab bar
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    zIndex: 1000,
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
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10,
  },
  deleteModalText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 15,
  },
  deleteModalWarning: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 20,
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
});