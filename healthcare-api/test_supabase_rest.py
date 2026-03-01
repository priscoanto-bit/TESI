from app.core.supabase_rest import SupabaseRestClient

sb = SupabaseRestClient()

# prova a leggere 1 persona (se la tabella è vuota torna [])
rows = sb.get("person", params={"select": "*", "limit": 1})
print("OK, response:", rows)
