import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';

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
  userId: string; // Adicionado para associar ao usuário
  createdAt: Date;
}

interface EventContextType {
  events: Event[];
  addEvent: (event: Omit<Event, 'id' | 'userId' | 'createdAt'>) => void;
  updateEvent: (id: string, updates: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  loading: boolean;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

// Dados iniciais de exemplo (apenas para demonstração)
const INITIAL_EVENTS: Omit<Event, 'id' | 'userId' | 'createdAt'>[] = [
  {
    name: 'Almoço da Empresa',
    date: '2024-02-15',
    guests: 50,
    items: [
      { menuItemId: '1', name: 'Sanduíche de Falafel', quantity: 3 },
      { menuItemId: '2', name: 'Salada Caesar', quantity: 2 },
    ],
    status: 'planning'
  },
  {
    name: 'Teste Checklist Completo',
    date: '2024-03-01',
    guests: 20,
    items: [
      { menuItemId: '3', name: 'Prato Completo', quantity: 2 },
    ],
    status: 'planning'
  }
];

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Carregar dados do Firestore quando o usuário mudar
  useEffect(() => {
    if (!user) {
      setEvents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Criar query para buscar eventos do usuário atual
    const q = query(
      collection(db, 'events'), 
      where('userId', '==', user.uid)
    );

    // Escutar mudanças em tempo real
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const eventsList: Event[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        eventsList.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
        } as Event);
      });
      
      setEvents(eventsList);
      setLoading(false);
    }, (error) => {
      console.error('Erro ao carregar eventos:', error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addEvent = async (event: Omit<Event, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const newEvent = {
        ...event,
        userId: user.uid,
        createdAt: new Date(),
      };

      await addDoc(collection(db, 'events'), newEvent);
    } catch (error) {
      console.error('Erro ao adicionar evento:', error);
      throw error;
    }
  };

  const updateEvent = async (id: string, updates: Partial<Event>) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const eventRef = doc(db, 'events', id);
      await updateDoc(eventRef, updates);
    } catch (error) {
      console.error('Erro ao atualizar evento:', error);
      throw error;
    }
  };

  const deleteEvent = async (id: string) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const eventRef = doc(db, 'events', id);
      await deleteDoc(eventRef);
    } catch (error) {
      console.error('Erro ao deletar evento:', error);
      throw error;
    }
  };

  const value = {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    loading,
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
} 