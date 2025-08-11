# Configuração do Firebase

## ✅ Configuração Concluída

A configuração do Firebase já foi realizada com sucesso! O projeto está configurado com:

- **Project ID:** bell-app-a52d5
- **Auth Domain:** bell-app-a52d5.firebaseapp.com
- **API Key:** Configurada
- **App ID:** 1:992122480758:web:9452bda97f5e1b15db1757

## Próximos Passos

### 1. Configurar Autenticação (se ainda não feito)

1. No console do Firebase, vá para "Authentication"
2. Clique em "Get started"
3. Vá para a aba "Sign-in method"
4. Habilite "Email/Password"
5. Clique em "Save"

### 2. Configurar Firestore Database (se ainda não feito)

1. No console do Firebase, vá para "Firestore Database"
2. Clique em "Create database"
3. Escolha "Start in test mode" (para desenvolvimento)
4. Escolha a localização mais próxima (ex: us-central1)

### 3. Configurar Regras do Firestore

1. No console do Firebase, vá para "Firestore Database"
2. Clique na aba "Rules"
3. Substitua as regras por:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuários só podem acessar seus próprios dados
    match /menuItems/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    match /events/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    match /checklistItems/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

**IMPORTANTE:** Copie apenas o código entre as linhas de ```, não inclua as linhas com ```.

### 4. Testar a Configuração

1. Execute o aplicativo: `npx expo start --web --port 8102`
2. Tente criar uma conta
3. Verifique se os dados aparecem no console do Firebase

## Estrutura dos Dados

### Collections no Firestore:

- **menuItems**: Itens do cardápio
  - `name`: Nome do item
  - `servings`: Número de porções
  - `description`: Descrição (opcional)
  - `components`: Array de componentes
  - `userId`: ID do usuário que criou
  - `createdAt`: Data de criação

- **events**: Eventos
  - `name`: Nome do evento
  - `date`: Data do evento
  - `guests`: Número de convidados
  - `items`: Array de itens do menu
  - `status`: Status do evento (planning/active/completed)
  - `userId`: ID do usuário que criou
  - `createdAt`: Data de criação

- **checklistItems**: Itens do checklist
  - `name`: Nome do item
  - `type`: Tipo (ingredient/sauce/utensil/packaging)
  - `quantity`: Quantidade
  - `unit`: Unidade
  - `completed`: Se está completo
  - `eventId`: ID do evento relacionado
  - `userId`: ID do usuário que criou
  - `createdAt`: Data de criação

## Segurança

- Todos os dados são associados ao `userId` do usuário autenticado
- Usuários só podem acessar seus próprios dados
- Autenticação obrigatória para todas as operações 