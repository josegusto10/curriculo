import json
import os
from datetime import datetime
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

DATA_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'curriculo_data.json')
MESSAGES_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mensagens.json')

DEFAULT_DATA = {
    "nome": "José Augusto Faria Barcelos",
    "titulo": "Desenvolvedor Backend Python",
    "subtitulo": "Transformando ideias em soluções digitais de alto impacto",
    "sobre": "Desenvolvedor apaixonado por tecnologia com mais de 5 anos de experiência criando soluções escaláveis e eficientes. Especializado em Python, APIs RESTful e arquiteturas de microsserviços. Acredito que código limpo e bem arquitetado é a base de produtos extraordinários.",
    "email": "joseaugustofariabarcelos@gmail.com",
    "telefone": "(31) 9 9999-9999",
    "endereco": "Belo Horizonte, MG",
    "linkedin": "linkedin.com/in/joseaugusto",
    "github": "github.com/joseaugusto",
    "experiencias": [
        {
            "cargo": "Founder",
            "empresa": "Crevva Group — crevvagroup.com",
            "periodo": "Nov 2025 — Presente",
            "descricao": "Fundação e liderança da Crevva Group, conduzindo a estratégia do negócio, desenvolvimento de produto e crescimento da empresa desde sua criação."
        },
        {
            "cargo": "Desenvolvedor Backend Pleno",
            "empresa": "TechCorp Solutions",
            "periodo": "Jan 2023 — Presente",
            "descricao": "Desenvolvimento e manutenção de APIs RESTful com Python/Flask e FastAPI. Integração com PostgreSQL e Redis. Implementação de pipelines CI/CD com GitHub Actions e containerização Docker."
        },
        {
            "cargo": "Desenvolvedor Python Junior",
            "empresa": "StartupXYZ",
            "periodo": "Mar 2022 — Dez 2022",
            "descricao": "Desenvolvimento de scripts de automação e APIs para processamento de dados em larga escala. Trabalho com Django, Celery e integração de serviços de terceiros via APIs REST."
        }
    ],
    "habilidades": [
        {"nome": "Python", "nivel": 92},
        {"nome": "Flask / FastAPI", "nivel": 88},
        {"nome": "PostgreSQL / Redis", "nivel": 82},
        {"nome": "Docker / Kubernetes", "nivel": 75},
        {"nome": "Git / CI-CD", "nivel": 87},
        {"nome": "Arquitetura REST", "nivel": 90}
    ],
    "educacao": [
        {
            "titulo": "Bacharelado em Ciência da Computação",
            "instituicao": "Universidade Federal de Minas Gerais (UFMG)",
            "periodo": "2018 — 2022",
            "descricao": "Formação sólida em algoritmos, estruturas de dados, engenharia de software e sistemas distribuídos. TCC em otimização de consultas em bancos de dados relacionais."
        }
    ],
    "projetos": [
        {
            "nome": "API de Gestão Financeira",
            "descricao": "API RESTful completa para controle de finanças pessoais com autenticação JWT, relatórios analíticos e integração com Open Banking.",
            "tecnologias": ["Python", "FastAPI", "PostgreSQL", "Docker", "JWT"],
            "link": "#"
        },
        {
            "nome": "Sistema de Monitoramento",
            "descricao": "Dashboard em tempo real para monitoramento de servidores e microsserviços com alertas automáticos via Slack e PagerDuty.",
            "tecnologias": ["Python", "Flask", "Redis", "WebSockets", "Grafana"],
            "link": "#"
        },
        {
            "nome": "Crawler de Dados Públicos",
            "descricao": "Ferramenta de extração e análise de dados de portais governamentais com geração automatizada de relatórios e dashboards interativos.",
            "tecnologias": ["Python", "Scrapy", "Pandas", "PostgreSQL", "Plotly"],
            "link": "#"
        }
    ]
}


def load_curriculo():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return DEFAULT_DATA


def save_curriculo(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def save_message(data):
    messages = []
    if os.path.exists(MESSAGES_FILE):
        with open(MESSAGES_FILE, 'r', encoding='utf-8') as f:
            messages = json.load(f)
    messages.append({**data, "recebido_em": datetime.now().isoformat()})
    with open(MESSAGES_FILE, 'w', encoding='utf-8') as f:
        json.dump(messages, f, ensure_ascii=False, indent=2)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/curriculo', methods=['GET'])
def obter_curriculo():
    return jsonify(load_curriculo())


@app.route('/api/curriculo', methods=['PUT'])
def atualizar_curriculo():
    data = request.get_json()
    if not data:
        return jsonify({"erro": "Dados inválidos"}), 400
    save_curriculo(data)
    return jsonify({"sucesso": True, "mensagem": "Currículo salvo com sucesso"})


@app.route('/api/contato', methods=['POST'])
def receber_contato():
    data = request.get_json()
    if not data or not all(k in data for k in ['nome', 'email', 'mensagem']):
        return jsonify({"erro": "Campos obrigatórios: nome, email e mensagem"}), 400
    save_message(data)
    return jsonify({"sucesso": True, "mensagem": "Mensagem recebida com sucesso! Retornarei em breve."})


if __name__ == '__main__':
    app.run(debug=True)
