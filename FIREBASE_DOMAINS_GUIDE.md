# 🌐 Como Encontrar Domínios Autorizados no Firebase

## 📍 Localização dos Domínios Autorizados

### Método 1: Via Authentication (Mais Comum)

1. **Acesse:** https://console.firebase.google.com/
2. **Selecione:** projeto `bell-app-a52d5`
3. **Clique em:** "Authentication" (menu lateral esquerdo)
4. **Clique na aba:** "Sign-in method" (no topo)
5. **Role para baixo** até encontrar a seção **"Authorized domains"**
   - Geralmente fica no final da página
   - Pode aparecer como "Domínios autorizados" se estiver em português

### Método 2: Via Project Settings

1. **Clique no ícone de engrenagem** ⚙️ (canto superior esquerdo)
2. **Selecione:** "Project settings"
3. **Vá para a aba:** "General"
4. **Role para baixo** até "Your apps"
5. **Na seção Web app,** clique em "Firebase SDK snippet"
6. **Procure por:** "authDomain" - esse é seu domínio principal

### Método 3: Se Não Encontrar (Nova Interface)

Se a interface mudou, procure por:
- **"Authentication"** → **"Settings"** → **"Authorized domains"**
- **"Authentication"** → **"Templates"** → **"Authorized domains"**
- **"Authentication"** → **"Users"** → botão **"Settings"** no topo

## ✅ O Que Deve Estar Configurado

### Domínios que DEVEM estar listados:
```
localhost
127.0.0.1
bell-app-a52d5.firebaseapp.com
```

### Como Adicionar Localhost (Se Não Estiver)

1. **Encontre a seção** "Authorized domains"
2. **Clique em** "Add domain" ou "Adicionar domínio"
3. **Digite:** `localhost`
4. **Clique em** "Add" ou "Adicionar"
5. **Repita para:** `127.0.0.1` (se necessário)

## 🔍 Se Ainda Não Encontrar

### Verifique Se Authentication Está Habilitado

1. **Vá para Authentication**
2. **Se aparecer "Get started"** → clique nele primeiro
3. **Depois vá para "Sign-in method"**
4. **Role para baixo** para encontrar os domínios

### Interface Pode Variar Por Região

- Interface em **Português:** "Domínios autorizados"
- Interface em **Inglês:** "Authorized domains"
- Interface **Nova:** pode estar em "Settings" dentro de Authentication

## 🛠️ Solução Alternativa (Se Não Encontrar)

### Teste Sem Configurar Domínios

1. **Primeiro teste:** tente criar uma conta no app
2. **Se der erro específico** de domínio não autorizado, então será necessário configurar
3. **Se funcionar:** os domínios já estão corretos por padrão

### Domínios Padrão do Firebase

O Firebase geralmente inclui automaticamente:
- `localhost` (para desenvolvimento)
- `[seu-projeto].firebaseapp.com` (para produção)

## 📱 Teste Rápido

### Para Verificar Se Está Funcionando:

1. **Acesse:** http://localhost:8103
2. **Tente criar uma conta** com:
   - Email: `teste@exemplo.com`
   - Senha: `123456`
3. **Observe os erros:**
   - **Erro 400:** Authentication não habilitado
   - **Erro de domínio:** "unauthorized-domain"
   - **Sucesso:** Conta criada e redirecionamento para tabs

## 🚨 Se Nada Funcionar

### Reinicie o Processo de Authentication

1. **Vá para Authentication**
2. **Procure por botão** "Settings" ou "Configurações"
3. **Ou clique em** "Sign-in method"
4. **Desabilite Email/Password**
5. **Habilite novamente**
6. **Isso pode recriar as configurações padrão**

## 📞 Sinais de Sucesso

### Quando Estiver Configurado Corretamente:

- ✅ Authentication aparece como "Enabled" ou "Habilitado"
- ✅ Email/Password aparece como "Enabled" na lista de providers
- ✅ Não há erros 400 ao tentar criar conta
- ✅ App redireciona para tabs após login bem-sucedido

## 🎯 Foco Principal

**O mais importante é:**
1. ✅ **Authentication habilitado**
2. ✅ **Email/Password ativado**
3. ⚠️ **Domínios são secundários** - muitas vezes funcionam por padrão

Se você conseguiu habilitar Authentication e Email/Password, tente testar o app primeiro. Os domínios autorizados são uma configuração mais avançada que nem sempre é necessária para desenvolvimento local. 