import os
import requests
from dotenv import load_dotenv

load_dotenv()

class SupabaseRestClient:
    def __init__(self):
        self.base_url = os.getenv("SUPABASE_URL")
        self.key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        if not self.base_url or not self.key:
            raise RuntimeError("SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY mancanti nel .env")

        self.headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
        }

    def get(self, table: str, params: dict | None = None):
        url = f"{self.base_url}/rest/v1/{table}"
        res = requests.get(url, headers=self.headers, params=params)
        res.raise_for_status()
        return res.json()

    def post(self, table: str, payload: dict, prefer_return: bool = True):
        url = f"{self.base_url}/rest/v1/{table}"
        headers = dict(self.headers)
        if prefer_return:
            headers["Prefer"] = "return=representation"
        res = requests.post(url, headers=headers, json=payload)
        res.raise_for_status()
        return res.json()
    
    def patch(self, table: str, payload: dict, filters: dict):
        url = f"{self.base_url}/rest/v1/{table}"
        headers = dict(self.headers)
        headers["Prefer"] = "return=representation"

        res = requests.patch(url, headers=headers, params=filters, json=payload, timeout=20)
        res.raise_for_status()
        return res.json()

    def delete(self, table: str, filters: dict):
        url = f"{self.base_url}/rest/v1/{table}"
        headers = dict(self.headers)
        headers["Prefer"] = "return=minimal"

        res = requests.delete(url, headers=headers, params=filters, timeout=20)
        res.raise_for_status()
        return {"deleted": True}
