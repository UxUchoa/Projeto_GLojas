# 📧 Configuração de Email para Autenticação

## Modo de Desenvolvimento (Padrão)

Por padrão, o sistema está em **modo de desenvolvimento** (`DEV_MODE=True`), o que significa que os emails **não são enviados de verdade**, mas sim **impressos no console** do servidor.

Isso permite testar todo o fluxo de autenticação sem precisar configurar um servidor de email.

## Como Usar em Produção (Enviar Emails Reais)

### Opção 1: Gmail (Mais Fácil)

1. **Ative a verificação em 2 etapas** na sua conta Google:
   - Vá em https://myaccount.google.com/security
   - Ative "Verificação em duas etapas"

2. **Gere uma senha de app**:
   - Vá em https://myaccount.google.com/apppasswords
   - Selecione "Email" e "Outro (nome personalizado)"
   - Digite "GLojas" e clique em "Gerar"
   - **Copie a senha gerada** (16 caracteres)

3. **Configure as variáveis de ambiente**:
   
   Edite o arquivo `backend/app/email_service.py` ou use variáveis de ambiente:
   
   ```bash
   # Windows (PowerShell)
   $env:DEV_MODE="False"
   $env:SMTP_HOST="smtp.gmail.com"
   $env:SMTP_PORT="587"
   $env:SMTP_USER="seu-email@gmail.com"
   $env:SMTP_PASSWORD="xxxx xxxx xxxx xxxx"  # Senha de app gerada
   ```

### Opção 2: Brevo (Recomendado para Produção)

1. **Crie uma conta grátis** em https://www.brevo.com
2. **Vá em "SMTP & API"** no menu
3. **Gere uma chave SMTP**
4. **Configure**:

   ```bash
   $env:DEV_MODE="False"
   $env:SMTP_HOST="smtp-relay.brevo.com"
   $env:SMTP_PORT="587"
   $env:SMTP_USER="seu-email@brevo.com"
   $env:SMTP_PASSWORD="sua-chave-smtp"
   ```

### Opção 3: Resend (Moderna e Simples)

1. **Crie uma conta** em https://resend.com
2. **Gere uma API key**
3. **Use a biblioteca `resend` do Python** (será necessário modificar ligeiramente o código)

## Testando

1. **Inicie o servidor** normalmente
2. **Registre um novo usuário** via API
3. **Verifique o console** (DEV_MODE) ou **seu email** (produção)
4. **Use o código OTP** recebido para verificar o email

## Estrutura dos Emails

### Email de Verificação (OTP)
- Assunto: "Verifique seu email - GLojas"
- Contém: Código de 6 dígitos
- Expira em: 10 minutos

### Email de Recuperação de Senha
- Assunto: "Recuperação de Senha - GLojas"
- Contém: Token único para reset
- Expira em: 1 hora

## Troubleshooting

### Erro: "Username and Password not accepted"
- Verifique se você está usando uma **senha de app** (não sua senha normal do Gmail)
- Certifique-se que a verificação em 2 etapas está ativada

### Erro: "Connection refused"
- Verifique se o `SMTP_HOST` e `SMTP_PORT` estão corretos
- Verifique sua conexão com a internet
- Alguns firewalls bloqueiam a porta 587

### Emails não chegam
- Verifique a pasta de spam
- Verifique se o email do remetente está correto
- Em DEV_MODE, os emails aparecem no console do servidor


