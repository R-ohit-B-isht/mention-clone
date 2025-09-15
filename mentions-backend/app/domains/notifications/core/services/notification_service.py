from typing import List, Dict, Optional
from enum import Enum
import smtplib
import requests
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.shared_kernel.common.database.mongodb_store import MongoDBManager

class NotificationChannel(Enum):
    EMAIL = "email"
    WEBHOOK = "webhook"
    SLACK = "slack"

class NotificationService:
    def __init__(self):
        self.db = MongoDBManager()
        self.notification_repo = self.db.get_repository("notifications")
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME")
        self.smtp_password = os.getenv("SMTP_PASSWORD")
        
    async def send_email_notification(self, recipients: List[str], subject: str, body: str):
        try:
            if not self.smtp_username or not self.smtp_password:
                print("SMTP credentials not configured")
                return False
            
            msg = MIMEMultipart()
            msg['From'] = self.smtp_username
            msg['To'] = ", ".join(recipients)
            msg['Subject'] = subject
            
            msg.attach(MIMEText(body, 'plain'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.smtp_username, self.smtp_password)
            text = msg.as_string()
            server.sendmail(self.smtp_username, recipients, text)
            server.quit()
            
            print(f"Email sent to {recipients}")
            return True
            
        except Exception as e:
            print(f"Failed to send email: {e}")
            return False
            
    async def send_webhook_notification(self, webhook_url: str, payload: Dict):
        try:
            response = requests.post(webhook_url, json=payload, timeout=10)
            response.raise_for_status()
            
            print(f"Webhook sent to {webhook_url}")
            return True
            
        except Exception as e:
            print(f"Failed to send webhook: {e}")
            return False
            
    async def send_slack_notification(self, webhook_url: str, message: str):
        try:
            payload = {
                "text": message,
                "username": "Mentions.so Bot",
                "icon_emoji": ":robot_face:"
            }
            
            response = requests.post(webhook_url, json=payload, timeout=10)
            response.raise_for_status()
            
            print(f"Slack notification sent")
            return True
            
        except Exception as e:
            print(f"Failed to send Slack notification: {e}")
            return False
    
    async def send_mention_alert(self, workspace_id: str, brand_name: str, mention_data: Dict):
        subject = f"New Mention Alert: {brand_name}"
        body = f"""
        A new mention has been detected for {brand_name}:
        
        Sentiment: {mention_data.get('sentiment', 'Unknown')}
        Model: {mention_data.get('model_id', 'Unknown')}
        Response: {mention_data.get('response_text', '')[:200]}...
        
        View full details in your Mentions.so dashboard.
        """
        
        recipients = [os.getenv("ALERT_EMAIL", "admin@mentions.so")]
        
        return await self.send_email_notification(recipients, subject, body)
    
    async def send_weekly_report(self, workspace_id: str, report_data: Dict):
        subject = f"Weekly Mentions Report - {report_data.get('workspace_name', 'Your Workspace')}"
        body = f"""
        Weekly Summary for {report_data.get('workspace_name', 'Your Workspace')}:
        
        Total Mentions: {report_data.get('total_mentions', 0)}
        Positive Sentiment: {report_data.get('positive_mentions', 0)}
        Negative Sentiment: {report_data.get('negative_mentions', 0)}
        
        Top Performing Brand: {report_data.get('top_brand', 'N/A')}
        Most Active Model: {report_data.get('top_model', 'N/A')}
        
        View detailed analytics in your dashboard.
        """
        
        recipients = [os.getenv("REPORT_EMAIL", "admin@mentions.so")]
        
        return await self.send_email_notification(recipients, subject, body)
