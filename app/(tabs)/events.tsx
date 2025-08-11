import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Modal,
  Platform,
} from 'react-native';
import { 
  Plus, 
  Calendar, 
  Users, 
  ChefHat, 
  Search, 
  Filter, 
  Edit3,
  Trash2,
  Copy,
  Play,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react-native';
import { useEvents } from '../../contexts/EventContext';
import { useMenu } from '../../contexts/MenuContext';
import { useChecklist } from '../../contexts/ChecklistContext';
import { formatDateBR, parseDateBR, isValidDateBR, isFutureDateBR } from '../../utils/dateUtils';
import { useCustomAlert } from '../../components/CustomAlert';
import { useRouter } from 'expo-router';

interface EventItem {
  menuItemId: string;
  name: string;
  quantity: number;
}

interface Event {
  id: string;
  name: string;
  date: string;
  guests: number;
  items: EventItem[];
  status: 'planning' | 'active' | 'completed';
}

// Componente de Calendário
const CalendarPicker = ({ 
  selectedDate, 
  onDateSelect, 
  onClose 
}: { 
  selectedDate: string; 
  onDateSelect: (date: string) => void; 
  onClose: () => void; 
}) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (selectedDate) {
      const date = new Date(selectedDate);
      return new Date(date.getFullYear(), date.getMonth(), 1);
    }
    return new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  });

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Adicionar dias vazios do início
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Adicionar dias do mês
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const handleDayPress = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (date < today) {
      // Usar window.alert para compatibilidade com web
      if (Platform.OS === 'web') {
        window.alert('Data Inválida: Não é possível selecionar datas passadas.');
      }
      return;
    }

    const isoDate = date.toISOString().split('T')[0];
    onDateSelect(isoDate);
    onClose();
  };

  const isSelectedDate = (date: Date) => {
    if (!selectedDate) return false;
    const selected = new Date(selectedDate);
    return date.toDateString() === selected.toDateString();
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPastDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <Modal visible={true} transparent animationType="slide">
      <View style={calendarStyles.overlay}>
        <View style={calendarStyles.container}>
          <View style={calendarStyles.header}>
            <TouchableOpacity 
              style={calendarStyles.navButton}
              onPress={() => navigateMonth('prev')}
            >
              <ChevronLeft size={24} color="#374151" />
            </TouchableOpacity>
            
            <Text style={calendarStyles.monthYear}>
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </Text>
            
            <TouchableOpacity 
              style={calendarStyles.navButton}
              onPress={() => navigateMonth('next')}
            >
              <ChevronRight size={24} color="#374151" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={calendarStyles.closeButton}
              onPress={onClose}
            >
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <View style={calendarStyles.daysHeader}>
            {daysOfWeek.map(day => (
              <Text key={day} style={calendarStyles.dayHeaderText}>
                {day}
              </Text>
            ))}
          </View>

          <View style={calendarStyles.daysGrid}>
            {days.map((date, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  calendarStyles.dayButton,
                  !date && calendarStyles.emptyDay,
                  date && isSelectedDate(date) && calendarStyles.selectedDay,
                  date && isToday(date) && !isSelectedDate(date) && calendarStyles.todayDay,
                  date && isPastDate(date) && calendarStyles.pastDay,
                ]}
                onPress={() => date && handleDayPress(date)}
                disabled={!date || isPastDate(date)}
              >
                {date && (
                  <Text style={[
                    calendarStyles.dayText,
                    isSelectedDate(date) && calendarStyles.selectedDayText,
                    isToday(date) && !isSelectedDate(date) && calendarStyles.todayDayText,
                    isPastDate(date) && calendarStyles.pastDayText,
                  ]}>
                    {date.getDate()}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={calendarStyles.footer}>
            <TouchableOpacity 
              style={calendarStyles.todayButton}
              onPress={() => handleDayPress(new Date())}
            >
              <Text style={calendarStyles.todayButtonText}>Hoje</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default function EventsScreen() {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();
  const { menuItems } = useMenu();
  const { getEventProgress } = useChecklist();
  const { showAlert, AlertComponent } = useCustomAlert();
  const router = useRouter();
  
  const [showNewEventModal, setShowNewEventModal] = useState(false);
  const [showMenuSelector, setShowMenuSelector] = useState(false);
  const [showEventFilters, setShowEventFilters] = useState(false);
  const [showCalendarPicker, setShowCalendarPicker] = useState(false);
  const [newEventName, setNewEventName] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventGuests, setNewEventGuests] = useState('');
  const [selectedItems, setSelectedItems] = useState<{ menuItemId: string; name: string; quantity: number }[]>([]);
  const [selectedMenuItems, setSelectedMenuItems] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [deletingEvent, setDeletingEvent] = useState<Event | null>(null);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<Event['status'] | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const getStatusColor = (status: Event['status']) => {
    switch (status) {
      case 'planning':
        return '#F59E0B';
      case 'active':
        return '#3B82F6';
      case 'completed':
        return '#10B981';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: Event['status']) => {
    switch (status) {
      case 'planning':
        return 'Planejando';
      case 'active':
        return 'Em andamento';
      case 'completed':
        return 'Concluído';
      default:
        return status;
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#10B981'; // Verde
    if (percentage >= 50) return '#F59E0B'; // Amarelo
    return '#EF4444'; // Vermelho
  };

  // Filtrar eventos baseado na busca e filtros
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesSearch = event.name.toLowerCase().includes(searchText.toLowerCase()) ||
                           formatDateBR(event.date).includes(searchText);
      const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [events, searchText, statusFilter]);

  const validateForm = () => {
    if (!newEventName.trim()) {
      showAlert('Erro', 'Por favor, informe o nome do evento.', 'error');
      return false;
    }
    
    if (!newEventDate) {
      showAlert('Erro', 'Por favor, selecione a data do evento.', 'error');
      return false;
    }

    // Validar se a data não é no passado
    const selectedDate = new Date(newEventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      showAlert('Erro', 'Não é possível criar eventos com datas passadas.', 'error');
      return false;
    }
    
    if (!newEventGuests.trim() || isNaN(Number(newEventGuests)) || Number(newEventGuests) <= 0) {
      showAlert('Erro', 'Por favor, informe um número válido de convidados.', 'error');
      return false;
    }
    
    if (selectedItems.length === 0) {
      showAlert('Erro', 'Por favor, selecione pelo menos um item do cardápio.', 'error');
      return false;
    }
    
    return true;
  };

  const handleSaveEvent = async () => {
    if (!validateForm()) {
      return;
    }

    const eventData = {
      name: newEventName.trim(),
      date: newEventDate, // Já está no formato ISO
      guests: Number(newEventGuests),
      items: selectedItems,
      status: editingEvent?.status || 'planning' as const,
    };

    // Confirmação simples que funciona no web
    const confirmar = window.confirm(
      `${editingEvent ? 'Atualizar' : 'Salvar'} o evento "${eventData.name}"?\n\nData: ${formatDateBR(eventData.date)}\nConvidados: ${eventData.guests}\nItens do cardápio: ${selectedItems.length}`
    );
    
    if (confirmar) {
      setSaving(true);
      
      try {
        if (editingEvent) {
          // Atualizar evento existente
          updateEvent(editingEvent.id, eventData);
        } else {
          // Criar novo evento
          addEvent(eventData);
        }
        
        // Limpar formulário
        clearForm();
        
        showAlert(
          '✅ Sucesso!',
          `Evento "${eventData.name}" ${editingEvent ? 'atualizado' : 'criado'} com sucesso!\n\nTotal de itens: ${selectedItems.length}`,
          'success'
        );
      } catch (error) {
        console.error('Erro ao salvar evento:', error);
        showAlert('❌ Erro', `Erro ao ${editingEvent ? 'atualizar' : 'salvar'} o evento. Tente novamente.`, 'error');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setNewEventName(event.name);
    setNewEventDate(event.date); // Manter formato ISO
    setNewEventGuests(event.guests.toString());
    setSelectedItems([...event.items]);
    setShowNewEventModal(true);
  };

  const handleDuplicateEvent = (event: Event) => {
    const duplicatedEvent: Omit<Event, 'id'> = {
      name: `${event.name} (Cópia)`,
      date: event.date,
      guests: event.guests,
      items: [...event.items],
      status: 'planning',
    };

    addEvent(duplicatedEvent);
    
    // Usar window.confirm para compatibilidade com web
    if (Platform.OS === 'web') {
      window.alert('✅ Sucesso! Evento duplicado com sucesso!');
    } else {
      // Para mobile, usar o sistema de alertas customizado
      showAlert('✅ Sucesso!', 'Evento duplicado com sucesso!', 'success');
    }
  };

  const handleDeleteEvent = (event: Event) => {
    setDeletingEvent(event);
  };

  const confirmDeleteEvent = () => {
    if (deletingEvent) {
      const confirmar = window.confirm(
        `Tem certeza que deseja excluir o evento "${deletingEvent.name}"?\n\nEsta ação não pode ser desfeita.`
      );
      
      if (confirmar) {
        deleteEvent(deletingEvent.id);
        setDeletingEvent(null);
        
        // Usar window.confirm para compatibilidade com web
        if (Platform.OS === 'web') {
          window.alert(`✅ Sucesso! Evento "${deletingEvent.name}" excluído com sucesso!`);
        } else {
          // Para mobile, usar o sistema de alertas customizado
          showAlert('✅ Sucesso!', `Evento "${deletingEvent.name}" excluído com sucesso!`, 'success');
        }
      }
    }
  };

  const handleStatusChange = (event: Event) => {
    const statusOrder: Event['status'][] = ['planning', 'active', 'completed'];
    const currentIndex = statusOrder.indexOf(event.status);
    const nextIndex = (currentIndex + 1) % statusOrder.length;
    const newStatus = statusOrder[nextIndex];
    
    updateEvent(event.id, { ...event, status: newStatus });
    
    // Usar window.confirm para compatibilidade com web
    if (Platform.OS === 'web') {
      window.alert(`✅ Status Atualizado! Evento "${event.name}" está agora: ${getStatusText(newStatus)}`);
    } else {
      // Para mobile, usar o sistema de alertas customizado
      showAlert('✅ Status Atualizado!', `Evento "${event.name}" está agora: ${getStatusText(newStatus)}`, 'success');
    }
  };

  const clearForm = () => {
    setEditingEvent(null);
    setNewEventName('');
    setNewEventDate('');
    setNewEventGuests('');
    setSelectedItems([]);
    setSelectedMenuItems(new Set());
    setShowNewEventModal(false);
  };

  const openMenuItemsModal = () => {
    setShowMenuSelector(true);
  };

  const closeMenuItemsModal = () => {
    setShowMenuSelector(false);
  };

  const toggleMenuItemSelection = (menuItemId: string) => {
    setSelectedMenuItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(menuItemId)) {
        newSet.delete(menuItemId);
      } else {
        newSet.add(menuItemId);
      }
      return newSet;
    });
  };

  const confirmMenuItemsSelection = () => {
    const newSelectedItems: EventItem[] = [];
    
    selectedMenuItems.forEach(menuItemId => {
      const menuItem = menuItems.find(item => item.id === menuItemId);
      if (menuItem) {
        // Verificar se já existe no evento
        const existingItem = selectedItems.find(item => item.menuItemId === menuItemId);
        if (existingItem) {
          newSelectedItems.push(existingItem);
        } else {
          newSelectedItems.push({
            menuItemId: menuItem.id,
            name: menuItem.name,
            quantity: 1,
          });
        }
      }
    });
    
    setSelectedItems(newSelectedItems);
    setShowMenuSelector(false);
  };

  const removeItemFromEvent = (menuItemId: string) => {
    setSelectedItems(prev => prev.filter(item => item.menuItemId !== menuItemId));
  };

  const updateItemQuantity = (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItemFromEvent(menuItemId);
      return;
    }
    
    setSelectedItems(prev => 
      prev.map(item => 
        item.menuItemId === menuItemId 
          ? { ...item, quantity }
          : item
      )
    );
  };

  const getStatusIcon = (status: Event['status']) => {
    switch (status) {
      case 'planning':
        return <Clock size={16} color="#F59E0B" />;
      case 'active':
        return <Play size={16} color="#3B82F6" />;
      case 'completed':
        return <CheckCircle size={16} color="#10B981" />;
      default:
        return <View style={{ width: 16, height: 16 }} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Eventos</Text>
        <Text style={styles.subtitle}>
          {`${filteredEvents.length || 0} de ${events.length || 0} eventos`}
        </Text>
      </View>

      {/* Barra de busca e filtros */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Buscar eventos..."
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          <Text style={styles.filtersTitle}>Filtrar por status:</Text>
          <View style={styles.statusFilters}>
            {(['all', 'planning', 'active', 'completed'] as const).map(status => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusFilterButton,
                  statusFilter === status && styles.statusFilterButtonActive
                ]}
                onPress={() => setStatusFilter(status)}
              >
                <Text style={[
                  styles.statusFilterText,
                  statusFilter === status && styles.statusFilterTextActive
                ]}>
                  {status === 'all' ? 'Todos' : getStatusText(status)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Lista de eventos */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredEvents.map(event => {
          const progress = getEventProgress(event.id);
          return (
            <TouchableOpacity 
              key={event.id} 
              style={styles.eventCard}
              onPress={() => router.push(`/(tabs)/checklist?eventId=${event.id}`)}
            >
              <View style={styles.cardHeader}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventName}>{event.name}</Text>
                  <View style={styles.eventMeta}>
                    <View style={styles.metaItem}>
                      <Calendar size={14} color="#6B7280" />
                      <Text style={styles.metaText}>{formatDateBR(event.date)}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Users size={14} color="#6B7280" />
                      <Text style={styles.metaText}>{`${event.guests || 0} pessoas`}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.cardActions}>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(event.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(event.status)}</Text>
                  </View>
                </View>
              </View>

              {/* Progresso do Checklist */}
              {progress.total > 0 && (
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${progress.percentage || 0}%` }]} />
                  </View>
                  <View style={styles.progressInfo}>
                    <Text style={[styles.progressPercentage, { color: getProgressColor(progress.percentage) }]}>
                      {Math.round(progress.percentage || 0)}%
                    </Text>
                    <Text style={styles.progressText}>
                      {`${progress.completed || 0} de ${progress.total || 0} itens organizados`}
                    </Text>
                  </View>
                </View>
              )}

              {/* Itens do evento */}
              <View style={styles.eventItems}>
                <Text style={styles.itemsTitle}>Itens selecionados:</Text>
                {event.items.slice(0, 3).map(item => (
                  <View key={`${item.menuItemId}-${item.quantity}`} style={styles.eventItem}>
                    <ChefHat size={14} color="#3B82F6" />
                    <Text style={styles.itemText}>
                      {`${item.quantity || 0} x ${item.name || ''}`}
                    </Text>
                  </View>
                ))}
                {event.items.length > 3 && (
                  <Text style={styles.moreItems}>{`+${event.items.length - 3} mais itens`}</Text>
                )}
              </View>

              {/* Ações do evento */}
              <View style={styles.eventActions}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleEditEvent(event);
                  }}
                >
                  <Edit3 size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>Editar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDuplicateEvent(event);
                  }}
                >
                  <Copy size={16} color="#10B981" />
                  <Text style={styles.actionButtonText}>Duplicar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleStatusChange(event);
                  }}
                >
                  {getStatusIcon(event.status)}
                  <Text style={styles.actionButtonText}>Status</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDeleteEvent(event);
                  }}
                >
                  <Trash2 size={16} color="#DC2626" />
                  <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Estado vazio */}
        {filteredEvents.length === 0 && (
          <View style={styles.emptyState}>
            <Calendar size={64} color="#D1D5DB" />
            <Text style={styles.emptyStateTitle}>Nenhum evento encontrado</Text>
            <Text style={styles.emptyStateText}>
              {events.length === 0 
                ? 'Comece criando seu primeiro evento!' 
                : 'Tente ajustar os filtros de busca.'
              }
            </Text>
          </View>
        )}
        
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Botão flutuante para adicionar evento */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => {
          clearForm();
          setShowNewEventModal(true);
        }}
      >
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Modal para criar/editar evento */}
      <Modal
        visible={showNewEventModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={clearForm}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingEvent ? 'Editar Evento' : 'Novo Evento'}
            </Text>
            <TouchableOpacity 
              onPress={handleSaveEvent}
              disabled={saving}
            >
              <Text style={[styles.modalSave, saving && styles.modalSaveDisabled]}>
                {saving ? 'Salvando...' : (editingEvent ? 'Atualizar' : 'Salvar')}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome do evento</Text>
              <TextInput
                style={styles.textInput}
                value={newEventName}
                onChangeText={setNewEventName}
                placeholder="Ex: Almoço da empresa"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Data do evento</Text>
              <TouchableOpacity 
                style={styles.datePickerButton}
                onPress={() => setShowCalendarPicker(true)}
              >
                <Calendar size={20} color="#6B7280" />
                <Text style={[styles.datePickerText, !newEventDate && styles.datePickerPlaceholder]}>
                  {newEventDate ? formatDateBR(newEventDate) : 'Selecione a data'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Número de convidados</Text>
              <TextInput
                style={styles.textInput}
                value={newEventGuests}
                onChangeText={setNewEventGuests}
                placeholder="Ex: 50"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.itemsHeader}>
                <Text style={styles.inputLabel}>Itens do cardápio</Text>
                <TouchableOpacity 
                  style={styles.addItemsButton}
                  onPress={openMenuItemsModal}
                >
                  <Plus size={16} color="#3B82F6" />
                  <Text style={styles.addItemsButtonText}>Selecionar</Text>
                </TouchableOpacity>
              </View>
              
              {selectedItems.length > 0 ? (
                <View style={styles.selectedItemsContainer}>
                  {selectedItems.map((item, index) => (
                    <View key={index} style={styles.selectedItem}>
                      <View style={styles.selectedItemInfo}>
                        <Text style={styles.selectedItemName}>{item.name}</Text>
                        <View style={styles.quantityControls}>
                          <TouchableOpacity 
                            style={styles.quantityButton}
                            onPress={() => updateItemQuantity(item.menuItemId, item.quantity - 1)}
                          >
                            <Text style={styles.quantityButtonText}>-</Text>
                          </TouchableOpacity>
                          <Text style={styles.quantityText}>{item.quantity}</Text>
                          <TouchableOpacity 
                            style={styles.quantityButton}
                            onPress={() => updateItemQuantity(item.menuItemId, item.quantity + 1)}
                          >
                            <Text style={styles.quantityButtonText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                      <TouchableOpacity 
                        style={styles.removeItemButton}
                        onPress={() => removeItemFromEvent(item.menuItemId)}
                      >
                        <X size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyItemsContainer}>
                  <Text style={styles.emptyItemsText}>
                    Nenhum item selecionado. Clique em &quot;Selecionar&quot; para incluir itens do cardápio.
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Modal para seleção múltipla de itens do cardápio */}
      <Modal
        visible={showMenuSelector}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeMenuItemsModal}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Selecionar Itens</Text>
            <TouchableOpacity onPress={confirmMenuItemsSelection}>
              <Text style={styles.modalSave}>Confirmar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.selectionInfo}>
              Selecione os itens que deseja incluir no evento:
            </Text>
            
            {menuItems.map(menuItem => (
              <TouchableOpacity 
                key={menuItem.id} 
                style={[
                  styles.menuItemOption,
                  selectedMenuItems.has(menuItem.id) && styles.menuItemOptionSelected
                ]}
                onPress={() => toggleMenuItemSelection(menuItem.id)}
              >
                <View style={styles.menuItemInfo}>
                  <Text style={styles.menuItemName}>{menuItem.name}</Text>
                  <Text style={styles.menuItemServings}>
                    {menuItem.servings} porções
                  </Text>
                </View>
                {selectedMenuItems.has(menuItem.id) && (
                  <CheckCircle size={20} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
            
            <View style={styles.selectionSummary}>
              <Text style={styles.selectionSummaryText}>
                {selectedMenuItems.size} item(s) selecionado(s)
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Modal de confirmação de exclusão */}
      <Modal
        visible={!!deletingEvent}
        animationType="fade"
        transparent={true}
      >
        <View style={styles.deleteModalOverlay}>
          <View style={styles.deleteModalContent}>
            <Text style={styles.deleteModalTitle}>Confirmar Exclusão</Text>
            <Text style={styles.deleteModalText}>
              Tem certeza que deseja excluir o evento &quot;{deletingEvent?.name}&quot;?
            </Text>
            <Text style={styles.deleteModalWarning}>
              Esta ação não pode ser desfeita.
            </Text>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity 
                style={styles.deleteModalButtonCancel}
                onPress={() => setDeletingEvent(null)}
              >
                <Text style={styles.deleteModalButtonTextCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.deleteModalButtonConfirm}
                onPress={confirmDeleteEvent}
              >
                <Text style={styles.deleteModalButtonTextConfirm}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Calendário */}
      {showCalendarPicker && (
        <CalendarPicker
          selectedDate={newEventDate}
          onDateSelect={(date) => {
            setNewEventDate(date);
            setShowCalendarPicker(false);
          }}
          onClose={() => setShowCalendarPicker(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  filterButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  statusFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  statusFilterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  statusFilterButtonActive: {
    backgroundColor: '#3B82F6',
  },
  statusFilterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  statusFilterTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  eventInfo: {
    flex: 1,
  },
  eventName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  eventMeta: {
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#6B7280',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  progressContainer: {
    marginTop: 12,
    marginBottom: 16,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
  },
  itemsPreview: {
    gap: 8,
    marginBottom: 16,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  itemPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemText: {
    fontSize: 14,
    color: '#6B7280',
  },
  eventActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  statusControls: {
    gap: 8,
  },
  statusControlsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: '#3B82F6',
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  statusButtonTextActive: {
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  bottomSpacing: {
    height: Platform.OS === 'ios' ? 110 : 110,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: Platform.OS === 'ios' ? 100 : 100,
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
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    color: '#6B7280',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
  },
  modalSaveDisabled: {
    color: '#9CA3AF',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  datePickerText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    marginLeft: 8,
  },
  datePickerPlaceholder: {
    color: '#9CA3AF',
  },
  itemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addItemsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  addItemsButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3B82F6',
  },
  selectedItemsContainer: {
    gap: 8,
  },
  selectedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectedItemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedItemName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    minWidth: 20,
    textAlign: 'center',
  },
  removeItemButton: {
    padding: 4,
  },
  emptyItemsContainer: {
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  emptyItemsText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  selectionInfo: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 16,
    textAlign: 'center',
  },
  menuItemOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  menuItemOptionSelected: {
    backgroundColor: '#F0F9FF',
    borderColor: '#3B82F6',
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  menuItemServings: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectionSummary: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  selectionSummaryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  deleteModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  deleteModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  deleteModalText: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  deleteModalWarning: {
    fontSize: 14,
    color: '#EF4444',
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '500',
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteModalButtonCancel: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteModalButtonConfirm: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteModalButtonTextCancel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  deleteModalButtonTextConfirm: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  eventItems: {
    marginBottom: 16,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  moreItems: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  deleteButton: {
    backgroundColor: '#F3F4F6',
  },
  deleteButtonText: {
    color: '#EF4444',
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
  },
});

const calendarStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '90%',
    maxWidth: 400,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
  },
  monthYear: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  closeButton: {
    padding: 8,
  },
  daysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  dayHeaderText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dayButton: {
    width: '14.28%', // 7 days in a week
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 4,
  },
  emptyDay: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 4,
  },
  selectedDay: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
  },
  selectedDayText: {
    color: '#FFFFFF',
  },
  todayDay: {
    backgroundColor: '#E0E7FF',
    borderRadius: 8,
  },
  todayDayText: {
    color: '#3B82F6',
  },
  pastDay: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  pastDayText: {
    color: '#9CA3AF',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  todayButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  todayButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});