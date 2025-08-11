import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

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

interface ChecklistContextType {
  checklistItems: ChecklistItem[];
  addChecklistItem: (item: Omit<ChecklistItem, 'id'>) => void;
  addMultipleChecklistItems: (items: ChecklistItem[]) => void;
  updateChecklistItem: (id: string, updates: Partial<ChecklistItem>) => void;
  deleteChecklistItem: (id: string) => void;
  toggleItem: (id: string) => void;
  getEventProgress: (eventId: string) => { completed: number; total: number; percentage: number };
  getEventChecklist: (eventId: string) => ChecklistItem[];
  clearEventChecklist: (eventId: string) => void;
  loading: boolean;
}

const ChecklistContext = createContext<ChecklistContextType | undefined>(undefined);

const STORAGE_KEY = '@checklist_items';

export function ChecklistProvider({ children }: { children: React.ReactNode }) {
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados do AsyncStorage na inicialização
  useEffect(() => {
    loadChecklistItems();
  }, []);

  const loadChecklistItems = async () => {
    try {
      let storedItems: string | null = null;
      
      if (Platform.OS === 'web') {
        // Fallback para localStorage no web
        storedItems = localStorage.getItem(STORAGE_KEY);
      } else {
        storedItems = await AsyncStorage.getItem(STORAGE_KEY);
      }
      
      if (storedItems) {
        const parsedItems = JSON.parse(storedItems);
        setChecklistItems(parsedItems);
      }
    } catch (error) {
      console.error('Erro ao carregar itens do checklist:', error);
      setChecklistItems([]);
    } finally {
      setLoading(false);
    }
  };

  const saveChecklistItems = async (items: ChecklistItem[]) => {
    try {
      const itemsJson = JSON.stringify(items);
      
      if (Platform.OS === 'web') {
        // Fallback para localStorage no web
        localStorage.setItem(STORAGE_KEY, itemsJson);
      } else {
        await AsyncStorage.setItem(STORAGE_KEY, itemsJson);
      }
    } catch (error) {
      console.error('Erro ao salvar itens do checklist:', error);
    }
  };

  const addChecklistItem = (item: Omit<ChecklistItem, 'id'>) => {
    // Gerar ID mais robusto
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    const extraRandom = Math.floor(Math.random() * 1000000);
    
    const newItem: ChecklistItem = {
      ...item,
      id: `${timestamp}-${random}-${extraRandom}`,
    };
    
    console.log('Adicionando item com ID:', newItem.id, 'Nome:', newItem.name, 'Tipo:', newItem.type);
    console.log('Total de itens antes da adição:', checklistItems.length);
    
    const updatedItems = [...checklistItems, newItem];
    console.log('Total de itens após adição:', updatedItems.length);
    
    setChecklistItems(updatedItems);
    saveChecklistItems(updatedItems);
  };

  const addMultipleChecklistItems = (items: ChecklistItem[]) => {
    const newItems = [...checklistItems, ...items];
    setChecklistItems(newItems);
    saveChecklistItems(newItems);
  };

  const updateChecklistItem = (id: string, updates: Partial<ChecklistItem>) => {
    const updatedItems = checklistItems.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    setChecklistItems(updatedItems);
    saveChecklistItems(updatedItems);
  };

  const deleteChecklistItem = (id: string) => {
    const updatedItems = checklistItems.filter(item => item.id !== id);
    setChecklistItems(updatedItems);
    saveChecklistItems(updatedItems);
  };

  const clearEventChecklist = (eventId: string) => {
    console.log('Limpando checklist do evento:', eventId);
    console.log('Itens antes da limpeza:', checklistItems.length);
    
    const itemsToRemove = checklistItems.filter(item => item.eventId === eventId);
    console.log('Itens a serem removidos:', itemsToRemove.length);
    
    const updatedItems = checklistItems.filter(item => item.eventId !== eventId);
    console.log('Itens após limpeza:', updatedItems.length);
    
    setChecklistItems(updatedItems);
    saveChecklistItems(updatedItems);
  };

  const toggleItem = (id: string) => {
    const updatedItems = checklistItems.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setChecklistItems(updatedItems);
    saveChecklistItems(updatedItems);
  };

  const getEventProgress = (eventId: string) => {
    const eventItems = checklistItems.filter(item => item.eventId === eventId);
    const completed = eventItems.filter(item => item.checked).length;
    const total = eventItems.length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    
    return { completed, total, percentage };
  };

  const getEventChecklist = (eventId: string) => {
    return checklistItems.filter(item => item.eventId === eventId);
  };

  return (
    <ChecklistContext.Provider
      value={{
        checklistItems,
        addChecklistItem,
        addMultipleChecklistItems,
        updateChecklistItem,
        deleteChecklistItem,
        clearEventChecklist,
        toggleItem,
        getEventProgress,
        getEventChecklist,
        loading,
      }}
    >
      {children}
    </ChecklistContext.Provider>
  );
}

export function useChecklist() {
  const context = useContext(ChecklistContext);
  if (context === undefined) {
    throw new Error('useChecklist deve ser usado dentro de um ChecklistProvider');
  }
  return context;
} 