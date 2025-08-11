# 🔍 Guia de Debug - Problema de Login

## 🎯 Objetivo
Identificar por que você consegue criar conta mas não consegue fazer login.

## 📋 Teste Passo a Passo

### Passo 1: Abrir o Console do Navegador
1. **Acesse:** http://localhost:8104
2. **Abra o console:** F12 → aba "Console"
3. **Limpe o console:** Ctrl+L
4. **Deixe o console aberto** durante todo o teste

### Passo 2: Criar uma Nova Conta (Para Ter Certeza)
1. **Clique em:** "Não tem conta? Criar"
2. **Use dados únicos:**
   - Email: `teste-debug@exemplo.com`
   - Senha: `123456`
3. **Clique em:** "Criar Conta"
4. **Observe o console** - deve aparecer logs como:
   ```
   📝 Login: Iniciando processo de autenticação
   🔥 Tentando criar conta com: teste-debug@exemplo.com
   🔥 Conta criada com sucesso: teste-debug@exemplo.com
   🔥 AuthStateChanged: Usuário logado: teste-debug@exemplo.com
   🔄 Index: Usuário autenticado, redirecionando para tabs
   ```

### Passo 3: Fazer Logout (Se Foi Logado Automaticamente)
1. **Se redirecionou para as tabs:** clique no botão de logout (ícone de sair)
2. **Observe o console:**
   ```
   🔥 Fazendo logout
   🔥 Logout bem-sucedido
   🔥 AuthStateChanged: Usuário deslogado
   🔄 Index: Usuário não autenticado, redirecionando para login
   ```

### Passo 4: Tentar Fazer Login
1. **Na tela de login, use os MESMOS dados:**
   - Email: `teste-debug@exemplo.com`
   - Senha: `123456`
2. **Clique em:** "Entrar"
3. **Observe atentamente o console**

## 🕵️ O Que Procurar no Console

### ✅ Login Bem-Sucedido (Esperado):
```
📝 Login: Iniciando processo de autenticação
🔥 Tentando fazer login com: teste-debug@exemplo.com
🔥 Login bem-sucedido: teste-debug@exemplo.com
🔄 Index: Usuário autenticado, redirecionando para tabs
```

### ❌ Possíveis Problemas:

#### Problema 1: Erro de Credenciais
```
📝 Login: Erro capturado: [algum erro]
📝 Login: Código do erro: auth/invalid-credential
📝 Login: Mensagem de erro: Email ou senha incorretos
```

#### Problema 2: Erro de Rede
```
📝 Login: Erro capturado: [erro de rede]
```

#### Problema 3: Login Sucesso Mas Não Redireciona
```
🔥 Login bem-sucedido: teste-debug@exemplo.com
// Mas não aparece: AuthStateChanged ou redirecionamento
```

## 📱 Teste Adicional: Verificar Firebase Console

### Verificar Se o Usuário Existe:
1. **Acesse:** https://console.firebase.google.com/
2. **Projeto:** bell-app-a52d5
3. **Vá para:** Authentication → Users
4. **Procure pelo email:** `teste-debug@exemplo.com`
5. **Verifique se existe** na lista

## 🔧 Possíveis Soluções Baseadas no Que Encontrar

### Se o Console Mostrar "invalid-credential":
- **Problema:** Senha incorreta ou usuário não existe
- **Solução:** Verificar se está usando exatamente a mesma senha

### Se o Console Mostrar Erro de Rede:
- **Problema:** Problema de conectividade
- **Solução:** Verificar conexão com internet

### Se Login Sucesso Mas Não Redireciona:
- **Problema:** Listener de autenticação não está funcionando
- **Solução:** Problema no `onAuthStateChanged`

### Se Não Aparecer Logs de Tentativa:
- **Problema:** JavaScript não está executando
- **Solução:** Recarregar a página (F5)

## 📊 Reporte dos Resultados

Depois de fazer o teste, me informe:

1. **Conseguiu criar a conta?** (sim/não)
2. **Que logs apareceram no console** durante a criação?
3. **Conseguiu fazer logout?** (sim/não)
4. **Que logs apareceram** durante o login?
5. **Qual foi a mensagem de erro** exata (se houver)?
6. **O usuário aparece** no Firebase Console?

## 🚀 Teste Rápido Alternativo

Se quiser um teste mais rápido:

1. **Acesse o app** com F12 aberto
2. **Tente fazer login** com qualquer conta que você criou
3. **Copie TODOS os logs** do console
4. **Me envie** os logs para análise

## 💡 Dicas Importantes

- **Use sempre F12** para ver os logs
- **Limpe o console** antes de cada teste
- **Anote exatamente** as mensagens que aparecem
- **Teste com dados simples** primeiro
- **Aguarde** alguns segundos entre cada ação 