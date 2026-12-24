<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=38&duration=3000&pause=1200&color=B5E549&center=true&vCenter=true&width=650&lines=Cai+na+Real" alt="Cai na Real" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white" alt="Django" />
  <img src="https://img.shields.io/badge/Django%20REST-FF1709?style=for-the-badge&logo=django&logoColor=white" alt="Django REST Framework" />
</p>

<p align="center"><strong>Descubra quanto subiu o que você compra no mercado.</strong></p>
<p align="center">Projeto pessoal de <a href="https://github.com/elizeuantonioq">Elizeu Antonio</a></p>

<hr />

## Sobre

O Cai na Real ajuda você a descobrir a sua própria inflação. A ideia é registrar as compras de mercado e ver quanto subiu cada produto, em qual mercado ele sai mais barato e se o preço de hoje está caro comparado ao que você já pagou.

## Em desenvolvimento

- [x] API para cadastrar compras e ver o histórico de preços por mercado
- [x] Tela para cadastrar e listar as compras
- [x] Tela de produtos com a variação de preço
- [ ] Leitura do texto da nota fiscal (NFC-e)
- [ ] Inflação pessoal comparada com o IPCA
- [ ] Site no ar

## Funcionalidades

- **Cadastro de compras** com mercado, data, quantidade e preço de cada item.
- **Lista das compras**, com os itens e o total de cada uma.
- **Variação de preço** de cada produto, da primeira à última compra.
- **Histórico de preços** com gráfico por mercado (Recharts).
- **Painel administrativo do Django** para consultar e corrigir as compras.

## Tecnologias

| Camada   | Ferramentas                                              |
| -------- | -------------------------------------------------------- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Recharts, ESLint       |
| Backend  | Python, Django 6, Django REST Framework, django-cors-headers |
| Banco    | SQLite (desenvolvimento)                                 |

## Estrutura

```
cai-na-real/
├── backend/
│   ├── config/            # settings, urls, wsgi/asgi
│   └── purchases/         # compras: modelos, API, admin e testes
├── frontend/
│   └── src/
│       ├── components/    # PurchaseForm, ProductRow, PriceHistoryChart...
│       ├── services/      # chamadas à API
│       └── utils/         # cálculos e testes
└── requirements.txt
```

## Rodar localmente

**Requisitos:** Python 3 (compatível com Django 6) e Node.js (compatível com Vite 8).

### 1. Backend

No PowerShell, a partir da raiz do projeto:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python backend/manage.py migrate
python backend/manage.py runserver
```

<details>
<summary>Usando Git Bash</summary>

```bash
python -m venv .venv
./.venv/Scripts/python.exe -m pip install -r requirements.txt
./.venv/Scripts/python.exe backend/manage.py migrate
./.venv/Scripts/python.exe backend/manage.py runserver
```

</details>

### 2. Frontend

Em outro terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Abra **http://localhost:5173**.

> No VS Code, a tarefa **"Rodar Cai na Real"** (`Terminal → Run Task`) sobe o backend e o frontend juntos, depois que o ambiente virtual estiver criado.

### 3. Painel administrativo (opcional)

```powershell
python backend/manage.py createsuperuser
```

Depois acesse **http://127.0.0.1:8000/admin/**.

## API

URL base: `http://127.0.0.1:8000/api`

| Método | Rota                             | Descrição                                                        |
| ------ | -------------------------------- | ---------------------------------------------------------------- |
| GET, POST | `/purchases/`                 | Lista as compras ou cadastra uma nova                            |
| GET, DELETE | `/purchases/<id>/`          | Mostra ou apaga uma compra                                       |
| GET    | `/products/`                     | Produtos comprados, com primeiro preço, último preço e variação  |
| GET    | `/products/<id>/history/`        | Preços do produto, agrupados por mercado                         |

Exemplo: `http://127.0.0.1:8000/api/products/`

## Configuração

Os valores padrão já servem para desenvolvimento local. Os modelos de configuração estão em `backend/.env.example` e `frontend/.env.example`.

| Variável                      | Onde       | Padrão                                         |
| ----------------------------- | ---------- | ---------------------------------------------- |
| `DJANGO_SECRET_KEY`           | backend    | chave fixa de desenvolvimento (só com debug ligado; obrigatória em produção) |
| `DJANGO_DEBUG`                | backend    | `true`                                         |
| `DJANGO_ALLOWED_HOSTS`        | backend    | `127.0.0.1,localhost`                          |
| `DJANGO_CORS_ALLOWED_ORIGINS` | backend    | `http://localhost:5173,http://127.0.0.1:5173`  |
| `VITE_API_URL`                | frontend   | `http://127.0.0.1:8000`                        |

As variáveis do Django são lidas do ambiente. Para o frontend, crie `frontend/.env.local` quando precisar apontar para outra API.

## Testes

```powershell
python backend/manage.py test purchases
cd frontend
npm test
npm run lint
npm run build
```

Os testes do backend cobrem o cadastro e a exclusão de compras, a variação e o histórico de preços. Os do frontend cobrem os cálculos da tela.

## Antes de publicar

Para colocar o backend em produção: defina uma nova `DJANGO_SECRET_KEY`, use `DJANGO_DEBUG=false`, configure `DJANGO_ALLOWED_HOSTS` e `DJANGO_CORS_ALLOWED_ORIGINS` e rode `python backend/manage.py check --deploy`. A chave antiga que ficou no histórico do Git **nunca** deve ser usada em produção.
