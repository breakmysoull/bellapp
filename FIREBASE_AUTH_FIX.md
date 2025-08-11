# 🔧 Correção do Erro de Autenticação Firebase

## ❌ Problema Identificado

Erro: `POST https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=... 400 (Bad Request)`

Este erro indica que a **Authentication não está habilitada** no console do Firebase.

## 🛠️ Solução Passo a Passo

### Passo 1: Acessar o Console do Firebase

1. Acesse: https://console.firebase.google.com/
2. Faça login com sua conta Google
3. Clique no projeto **bell-app-a52d5**

### Passo 2: Habilitar Authentication

1. No menu lateral esquerdo, clique em **"Authentication"**
2. Se aparecer "Get started", clique nele
3. Vá para a aba **"Sign-in method"**
4. Procure por **"Email/Password"** na lista
5. Clique na linha "Email/Password"
6. **ATIVE** o toggle "Enable"
7. Clique em **"Save"**

### Passo 3: Verificar Domínios Autorizados

1. Ainda na aba "Sign-in method"
2. Role para baixo até "Authorized domains"
3. Verifique se estes domínios estão listados:
   - `localhost`
   - `bell-app-a52d5.firebaseapp.com`
4. Se `localhost` não estiver, clique em "Add domain" e adicione

### Passo 4: Configurar Firestore (se ainda não feito)

1. No menu lateral, clique em **"Firestore Database"**
2. Clique em **"Create database"**
3. Escolha **"Start in test mode"**
4. Selecione a localização (ex: us-central1)
5. Clique em **"Done"**

### Passo 5: Configurar Regras do Firestore

1. Na aba **"Rules"** do Firestore
2. Substitua o conteúdo por:

```javascript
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

3. Clique em **"Publish"**

## 🧪 Teste da Correção

### Opção 1: Teste Rápido no Console
1. Vá para Authentication > Users
2. Clique em "Add user"
3. Adicione um email e senha de teste
4. Se funcionar, o problema está resolvido

### Opção 2: Teste no Aplicativo
1. Acesse: http://localhost:8103
2. Tente criar uma conta nova
3. Verifique se não aparece mais o erro 400

## 📋 Checklist de Verificação

- [ ] Authentication habilitado no Firebase Console
- [ ] Email/Password provider ativado
- [ ] Domínios localhost e firebaseapp.com autorizados
- [ ] Firestore Database criado
- [ ] Regras do Firestore configuradas
- [ ] Teste de criação de usuário realizado

## 🔍 Como Verificar se Funcionou

1. **No Firebase Console:**
   - Vá em Authentication > Users
   - Deve mostrar usuários criados

2. **No Aplicativo:**
   - Não deve mostrar erro 400
   - Deve conseguir criar conta e fazer login
   - Deve redirecionar para as tabs após login

## 🆘 Se Ainda Não Funcionar

1. **Verifique o Project ID:**
   - Certifique-se que está usando o projeto correto: `bell-app-a52d5`

2. **Limpe o Cache:**
   - Feche o navegador
   - Reabra e teste novamente

3. **Verifique a API Key:**
   - No Firebase Console > Project Settings
   - Confirme se a API Key está correta

4. **Aguarde Propagação:**
   - Mudanças no Firebase podem levar até 5 minutos para propagar

## 📱 Próximos Passos Após Correção

1. Criar uma conta de teste
2. Testar login/logout
3. Verificar se os dados aparecem no Firestore
4. Testar criação de itens do cardápio
5. Verificar se os dados são associados ao usuário correto 