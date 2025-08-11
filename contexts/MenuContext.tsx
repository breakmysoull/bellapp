import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';

interface Component {
  id: string;
  name: string;
  type: 'ingredient' | 'sauce' | 'utensil' | 'packaging';
  quantity: string;
  unit: string;
  notes?: string;
}

interface MenuItem {
  id: string;
  name: string;
  components: Component[];
  servings: number;
  description?: string;
  userId: string; // Adicionado para associar ao usuário
  createdAt: Date;
}

interface MenuContextType {
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id' | 'userId' | 'createdAt'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  loading: boolean;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

// Dados iniciais de exemplo (apenas para demonstração)
const INITIAL_MENU_ITEMS: Omit<MenuItem, 'id' | 'userId' | 'createdAt'>[] = [
  {
    name: 'Sanduíche de Falafel',
    servings: 10,
    description: 'Sanduíche vegetariano com falafel caseiro e vegetais frescos',
    components: [
      { id: '1', name: 'Falafel', type: 'ingredient', quantity: '20', unit: 'unidades' },
      { id: '2', name: 'Pão árabe', type: 'ingredient', quantity: '10', unit: 'unidades' },
      { id: '3', name: 'Molho tahine', type: 'sauce', quantity: '200', unit: 'ml' },
      { id: '4', name: 'Frigideira', type: 'utensil', quantity: '1', unit: 'unidade' },
      { id: '5', name: 'Papel alumínio', type: 'packaging', quantity: '10', unit: 'folhas' },
    ],
  },
  {
    name: 'Salada Caesar',
    servings: 8,
    description: 'Salada fresca com molho caesar tradicional',
    components: [
      { id: '5', name: 'Alface americana', type: 'ingredient', quantity: '2', unit: 'pés' },
      { id: '6', name: 'Molho caesar', type: 'sauce', quantity: '200', unit: 'ml' },
      { id: '7', name: 'Saladeira', type: 'utensil', quantity: '1', unit: 'unidade' },
      { id: '8', name: 'Potes pequenos', type: 'packaging', quantity: '8', unit: 'unidades' },
    ],
  },
  {
    name: 'Prato Completo',
    servings: 15,
    description: 'Prato completo com todos os tipos de componentes',
    components: [
      { id: '9', name: 'Frango', type: 'ingredient', quantity: '3', unit: 'kg' },
      { id: '10', name: 'Molho de ervas', type: 'sauce', quantity: '300', unit: 'ml' },
      { id: '11', name: 'Frigideira', type: 'utensil', quantity: '2', unit: 'unidades' },
      { id: '12', name: 'Pratos', type: 'packaging', quantity: '15', unit: 'unidades' },
    ],
  },
];

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Carregar dados do Firestore quando o usuário mudar
  useEffect(() => {
    if (!user) {
      setMenuItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Criar query para buscar itens do usuário atual
    const q = query(
      collection(db, 'menuItems'), 
      where('userId', '==', user.uid)
    );

    // Escutar mudanças em tempo real
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const items: MenuItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
        } as MenuItem);
      });
      
      setMenuItems(items);
      setLoading(false);
    }, (error) => {
      console.error('Erro ao carregar itens do menu:', error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addMenuItem = async (item: Omit<MenuItem, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const newItem = {
        ...item,
        userId: user.uid,
        createdAt: new Date(),
      };

      await addDoc(collection(db, 'menuItems'), newItem);
    } catch (error) {
      console.error('Erro ao adicionar item:', error);
      throw error;
    }
  };

  const updateMenuItem = async (id: string, updates: Partial<MenuItem>) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const itemRef = doc(db, 'menuItems', id);
      await updateDoc(itemRef, updates);
    } catch (error) {
      console.error('Erro ao atualizar item:', error);
      throw error;
    }
  };

  const deleteMenuItem = async (id: string) => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    try {
      const itemRef = doc(db, 'menuItems', id);
      await deleteDoc(itemRef);
    } catch (error) {
      console.error('Erro ao deletar item:', error);
      throw error;
    }
  };

  const value = {
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    loading,
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const context = useContext(MenuContext);
  if (context === undefined) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
} 