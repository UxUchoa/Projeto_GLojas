"""
Serviço de envio de emails
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List
import os

# Configurações de Email (usando variáveis de ambiente)
SMTP_HOST = os.getenv("SMTP_HOST", "smtp-relay.brevo.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "9846f9001@smtp-brevo.com")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "zmRO3BU5fsEKaw9C")  # ✅ Senha-mestre atualizada
# ⚠️ IMPORTANTE: Use um email VERIFICADO no Brevo como remetente
SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL", "uchoalucastt@gmail.com")  # ✅ Email verificado
SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "Glojas")

# Flag para modo de desenvolvimento (imprime emails no console em vez de enviar)
# True = Modo DEV (apenas imprime no console, NÃO envia emails)
# False = Modo PRODUÇÃO (envia emails reais via Brevo)
DEV_MODE = os.getenv("DEV_MODE", "True").lower() == "true"

def send_email(to_email: str, subject: str, html_content: str, text_content: str = None):
    """
    Envia um email
    Args:
        to_email: Email do destinatário
        subject: Assunto do email
        html_content: Conteúdo HTML do email
        text_content: Versão texto do email (opcional)
    """
    # Modo de desenvolvimento: apenas imprime no console
    if DEV_MODE:
        print("\n" + "="*60)
        print("📧 EMAIL (DEV MODE - NÃO ENVIADO)")
        print("="*60)
        print(f"Para: {to_email}")
        print(f"Assunto: {subject}")
        print("-"*60)
        print(html_content if html_content else text_content)
        print("="*60 + "\n")
        return True
    
    # Modo de produção: envia email real
    try:
        # Criar mensagem
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = f"{SMTP_FROM_NAME} <{SMTP_FROM_EMAIL}>"
        message["To"] = to_email
        
        # Adicionar conteúdo texto
        if text_content:
            part1 = MIMEText(text_content, "plain")
            message.attach(part1)
        
        # Adicionar conteúdo HTML
        if html_content:
            part2 = MIMEText(html_content, "html")
            message.attach(part2)
        
        # Conectar ao servidor e enviar
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(message)
        
        print(f"✅ Email enviado com sucesso para {to_email}")
        return True
    
    except Exception as e:
        print(f"❌ Erro ao enviar email: {e}")
        return False

def send_verification_email(to_email: str, otp_code: str, user_name: str = ""):
    """Envia email de verificação com código OTP"""
    subject = "Verifique seu email - GLojas"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #00916c; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
            .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }}
            .otp-code {{ background: #fff; border: 2px dashed #00916c; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0; border-radius: 8px; }}
            .footer {{ text-align: center; margin-top: 20px; font-size: 12px; color: #666; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 Bem-vindo ao GLojas!</h1>
            </div>
            <div class="content">
                <p>Olá{' ' + user_name if user_name else ''},</p>
                <p>Obrigado por se registrar! Use o código abaixo para verificar seu email:</p>
                <div class="otp-code">{otp_code}</div>
                <p><strong>Este código expira em 10 minutos.</strong></p>
                <p>Se você não solicitou este código, pode ignorar este email com segurança.</p>
            </div>
            <div class="footer">
                <p>© 2025 GLojas. Todos os direitos reservados.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    text_content = f"""
    Bem-vindo ao GLojas!
    
    Olá{' ' + user_name if user_name else ''},
    
    Obrigado por se registrar! Use o código abaixo para verificar seu email:
    
    {otp_code}
    
    Este código expira em 10 minutos.
    
    Se você não solicitou este código, pode ignorar este email com segurança.
    """
    
    return send_email(to_email, subject, html_content, text_content)

def send_password_reset_email(to_email: str, reset_token: str, user_name: str = ""):
    """Envia email com código OTP para reset de senha"""
    subject = "Recuperação de Senha - GLojas"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #00916c; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }} 
            .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }}
            .otp-code {{ background: #fff; border: 2px dashed #00916c; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0; border-radius: 8px; }}
            .footer {{ text-align: center; margin-top: 20px; font-size: 12px; color: #666; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔐 Recuperação de Senha</h1>
            </div>
            <div class="content">
                <p>Olá{' ' + user_name if user_name else ''},</p>
                <p>Você solicitou a recuperação de senha. Use o código abaixo no aplicativo:</p>
                <div class="otp-code">{reset_token}</div>
                <p><strong>Este código expira em 10 minutos.</strong></p>
                <p>Se você não solicitou a recuperação de senha, ignore este email com segurança.</p>
            </div>
            <div class="footer">
                <p>© 2025 GLojas. Todos os direitos reservados.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    text_content = f"""
    Recuperação de Senha - GLojas
    
    Olá{' ' + user_name if user_name else ''},
    
    Você solicitou a recuperação de senha. Use o código abaixo no aplicativo:
    
    Código: {reset_token}
    
    Este código expira em 10 minutos.
    
    Se você não solicitou a recuperação de senha, ignore este email.
    """
    
    return send_email(to_email, subject, html_content, text_content)

