import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { ChefHat, Utensils, Package, Share, Download, CircleCheck as CheckCircle2, Circle, Calendar, Users } from 'lucide-react-native';
import { useLocalSearchParams } from 'expo-router';
import { useChecklist } from '../../contexts/ChecklistContext';
import { useEvents } from '../../contexts/EventContext';
import { useMenu } from '../../contexts/MenuContext';
import { formatDateBR } from '../../utils/dateUtils';

interface ChecklistItem {
  id: string;
  name: string;
  type: 'ingredient' | 'sauce' | 'utensil' | 'packaging';
  totalQuantity: string;
  unit: string;
  checked: boolean;
  fromItems: string[];
  eventId: string;
}

export default function ChecklistScreen() {
  const { toggleItem, getEventChecklist, clearEventChecklist, addMultipleChecklistItems } = useChecklist();
  const { events } = useEvents();
  const { menuItems } = useMenu();
  
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [showEventSelector, setShowEventSelector] = useState(false);

  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  
  // Ref para controlar se o checklist já foi gerado para um evento específico
  const generatedEventsRef = useRef<Set<string>>(new Set());

  // Gerar checklist baseado no evento selecionado
  const generateChecklistFromEvent = useCallback((eventId: string) => {
    // Verificar se o checklist já foi gerado para este evento
    if (generatedEventsRef.current.has(eventId)) {
      console.log('Checklist já foi gerado para este evento:', eventId);
      return;
    }

    const event = events.find(e => e.id === eventId);
    if (!event) return;

    console.log('Gerando checklist para evento:', event.name);
    console.log('Itens do evento:', event.items);

    // Limpar checklist existente para este evento
    clearEventChecklist(eventId);

    // Agrupar componentes por tipo
    const componentsByType: Record<string, any[]> = {};
    
    event.items.forEach(eventItem => {
      const menuItem = menuItems.find(mi => mi.id === eventItem.menuItemId);
      if (!menuItem) {
        console.log('Menu item não encontrado:', eventItem.menuItemId);
        return;
      }

      console.log('Processando menu item:', menuItem.name);
      console.log('Componentes:', menuItem.components);

      menuItem.components.forEach(component => {
        const key = component.type;
        if (!componentsByType[key]) {
          componentsByType[key] = [];
        }

        // Calcular quantidade total baseada na quantidade do evento
        const totalQuantity = (parseFloat(component.quantity) * eventItem.quantity).toString();
        
        const existingComponent = componentsByType[key].find(c => c.name === component.name);
        if (existingComponent) {
          // Somar quantidades se já existe
          existingComponent.totalQuantity = (parseFloat(existingComponent.totalQuantity) + parseFloat(totalQuantity)).toString();
          existingComponent.fromItems.push(`${menuItem.name} (${eventItem.quantity}x)`);
        } else {
          componentsByType[key].push({
            name: component.name,
            type: component.type,
            totalQuantity,
            unit: component.unit,
            fromItems: [`${menuItem.name} (${eventItem.quantity}x)`],
            eventId,
          });
        }
      });
    });

    console.log('Componentes agrupados por tipo:', componentsByType);
    console.log('Tipos encontrados:', Object.keys(componentsByType));
    console.log('Total de componentes por tipo:', Object.keys(componentsByType).map(type => `${type}: ${componentsByType[type].length}`));

    // Adicionar todos os itens em uma única operação
    const allComponents = Object.values(componentsByType).flat();
    console.log('Total de componentes a adicionar:', allComponents.length);
    
    // Gerar todos os itens com IDs únicos de uma vez
    const timestamp = Date.now();
    const newItems = allComponents.map((component, index) => {
      const extraRandom = Math.floor(Math.random() * 1000000);
      const random = Math.random().toString(36).substr(2, 9);
      
      return {
        id: `${timestamp}-${index}-${extraRandom}-${random}`,
        name: component.name,
        type: component.type,
        totalQuantity: component.totalQuantity,
        unit: component.unit,
        checked: false,
        fromItems: component.fromItems,
        eventId: component.eventId,
      };
    });

    console.log('Novos itens gerados:', newItems);
    addMultipleChecklistItems(newItems);
    
    // Marcar este evento como já processado
    generatedEventsRef.current.add(eventId);
    console.log('Evento marcado como processado:', eventId);
  }, [events, menuItems, clearEventChecklist, addMultipleChecklistItems]);

  useEffect(() => {
    if (eventId && !generatedEventsRef.current.has(eventId)) {
      setSelectedEventId(eventId);
      generateChecklistFromEvent(eventId);
    } else if (eventId) {
      setSelectedEventId(eventId);
    }
  }, [eventId, generateChecklistFromEvent]);

  const handleEventSelect = (eventId: string) => {
    setSelectedEventId(eventId);
    setShowEventSelector(false);
    
    // Limpar a marcação anterior e gerar novo checklist
    generatedEventsRef.current.delete(eventId);
    generateChecklistFromEvent(eventId);
  };

  const selectedEvent = events.find(e => e.id === selectedEventId);
  const eventChecklistItems = selectedEventId ? getEventChecklist(selectedEventId) : [];
  const completedItems = eventChecklistItems.filter(item => item.checked).length;
  const totalItems = eventChecklistItems.length;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;
  
  console.log('Progresso calculado:', { completedItems, totalItems, progress });

  const getIcon = (type: ChecklistItem['type']) => {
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

  const groupedItems = eventChecklistItems.reduce((groups, item) => {
    const key = item.type;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {} as Record<string, ChecklistItem[]>);

  console.log('Itens do checklist do evento:', eventChecklistItems);
  console.log('Detalhes dos itens:', eventChecklistItems.map(item => ({ id: item.id, name: item.name, type: item.type })));
  console.log('Itens agrupados para renderização:', groupedItems);
  console.log('Tipos sendo renderizados:', Object.keys(groupedItems));
  console.log('Quantidades por tipo:', Object.entries(groupedItems).map(([type, items]) => `${type}: ${items.length} itens`));

  const getTypeTitle = (type: string) => {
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Checklist do Evento</Text>
        
        {selectedEvent ? (
          <>
            <Text style={styles.subtitle}>
              {selectedEvent.name} - {formatDateBR(selectedEvent.date)}
            </Text>
            
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress || 0}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {completedItems || 0} de {totalItems || 0} itens ({Math.round(progress || 0)}%)
              </Text>
            </View>
          </>
        ) : (
          <Text style={styles.subtitle}>Selecione um evento para começar</Text>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, !selectedEventId && styles.actionButtonDisabled]}
          onPress={() => setShowEventSelector(true)}
        >
          <Calendar size={18} color={selectedEventId ? "#3B82F6" : "#9CA3AF"} />
          <Text style={[styles.actionText, !selectedEventId && styles.actionTextDisabled]}>
            {selectedEvent ? 'Trocar Evento' : 'Selecionar Evento'}
          </Text>
        </TouchableOpacity>
        
        {selectedEventId && (
          <>
            <TouchableOpacity style={styles.actionButton}>
              <Share size={18} color="#3B82F6" />
              <Text style={styles.actionText}>Compartilhar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Download size={18} color="#3B82F6" />
              <Text style={styles.actionText}>Exportar</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedEventId ? (
          Object.entries(groupedItems).map(([type, items]) => (
            <View key={type} style={styles.section}>
              <Text style={styles.sectionTitle}>{getTypeTitle(type)}</Text>
              
              {items.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.checklistItem, item.checked && styles.checkedItem]}
                  onPress={() => toggleItem(item.id)}
                >
                  <View style={styles.itemLeft}>
                    <View style={styles.checkbox}>
                      {item.checked ? (
                        <CheckCircle2 size={24} color="#10B981" />
                      ) : (
                        <Circle size={24} color="#D1D5DB" />
                      )}
                    </View>
                    {getIcon(item.type)}
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, item.checked && styles.checkedText]}>
                        {item.name || ''}
                      </Text>
                      <Text style={styles.itemQuantity}>
                        {`${item.totalQuantity || ''}${item.unit ? ` ${item.unit}` : ''}`.trim()}
                      </Text>
                      <Text style={styles.itemOrigin}>
                        {(item.fromItems || []).join(', ') || 'Origem não especificada'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Selecione um evento para visualizar o checklist de organização
            </Text>
          </View>
        )}
        
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Modal para seleção de evento */}
      <Modal
        visible={showEventSelector}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowEventSelector(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Selecionar Evento</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {events.length > 0 ? (
              events.map(event => (
                <TouchableOpacity 
                  key={event.id} 
                  style={styles.eventOption}
                  onPress={() => handleEventSelect(event.id)}
                >
                  <View style={styles.eventOptionInfo}>
                    <Text style={styles.eventOptionName}>{event.name}</Text>
                    <View style={styles.eventOptionMeta}>
                      <View style={styles.eventOptionMetaItem}>
                        <Calendar size={14} color="#6B7280" />
                        <Text style={styles.eventOptionMetaText}>
                          {formatDateBR(event.date)}
                        </Text>
                      </View>
                      <View style={styles.eventOptionMetaItem}>
                        <Users size={14} color="#6B7280" />
                        <Text style={styles.eventOptionMetaText}>
                          {event.guests} pessoas
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.eventOptionItems}>
                    {event.items.length} itens
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyEventsState}>
                <Text style={styles.emptyEventsText}>
                  Nenhum evento encontrado. Crie um evento primeiro.
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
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
    marginBottom: 16,
  },
  progressContainer: {
    gap: 8,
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
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    gap: 8,
  },
  actionButtonDisabled: {
    backgroundColor: '#F9FAFB',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  actionTextDisabled: {
    color: '#9CA3AF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  checklistItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  checkedItem: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  itemQuantity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 2,
  },
  itemOrigin: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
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
    height: Platform.OS === 'ios' ? 30 : 20, // Ajustar para nova tab bar height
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
  modalContent: {
    flex: 1,
    padding: 20,
  },
  eventOption: {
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
  eventOptionInfo: {
    flex: 1,
  },
  eventOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  eventOptionMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  eventOptionMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventOptionMetaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  eventOptionItems: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  emptyEventsState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEventsText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});