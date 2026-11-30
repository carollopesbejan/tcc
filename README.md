# TCC – Controle de Dispensa

Monorepo com:

- `backend-api/` – API REST em Python (FastAPI + SQLite)
- `frontend-app/` – app React Native com Expo (SDK 54, expo-router)

## 1. Rodar a API (no computador)

```bash
cd backend-api
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

> `--host 0.0.0.0` é obrigatório para o celular conseguir acessar a API pela rede.
> O banco `dispensa.db` é criado automaticamente na primeira execução.
> Documentação interativa: http://localhost:8000/docs

Rotas: `GET /items`, `GET /items/{id}`, `POST /items`, `PUT /items/{id}`, `DELETE /items/{id}`.

## 2. Rodar o app no Expo Go

```bash
cd frontend-app
npm install
npx expo start
```

Escaneie o QR code com o app **Expo Go** (o celular precisa estar na **mesma rede Wi-Fi** do computador).

O app descobre sozinho o IP do computador (o mesmo usado pelo `expo start`) e acessa a API na porta 8000 — não é preciso editar IP no código. Para usar outro endereço (ex.: modo `--tunnel` ou API em outra máquina), crie `frontend-app/.env`:

```
EXPO_PUBLIC_API_URL=http://SEU_IP:8000
```

A tela **Perfil** mostra qual endereço de API está sendo usado e se a conexão está funcionando.

### Problemas comuns

- **"Sem conexão com o servidor"**: confira se a API está rodando com `--host 0.0.0.0`, se o celular está no mesmo Wi-Fi e se o firewall do computador libera a porta 8000 (`sudo ufw allow 8000`).
- **Expo Go diz que o projeto é incompatível**: o projeto usa o SDK 54; a versão do Expo Go instalada precisa suportar esse SDK.
