# 🅿️ UniCesumar Parking

Sistema de gerenciamento de estacionamento desenvolvido como projeto acadêmico para a **UniCesumar**. Disponível em duas versões: interface web moderna (dark dashboard) e aplicação via terminal (CLI em Python).

---

## 📸 Preview

> Interface web com tema dark tech, relógio em tempo real, painel de métricas e histórico de saídas.

---

## ✨ Funcionalidades

- **Registro de entrada e saída** de veículos por placa
- **Cálculo automático de tarifas** com base no tempo de permanência
- **Isenção gratuita** para permanências de até 15 minutos
- **Painel de métricas** em tempo real (veículos no pátio, receita, saídas, isentos)
- **Distribuição visual** por tipo de veículo (motocicleta, carro, camionete)
- **Histórico completo** de saídas do dia
- **Relógio ao vivo** com indicador de status (Aberto / Fechado)
- **Encerramento do dia** com relatório de todos os veículos
- **Versão CLI** completa em Python para uso via terminal

---

## 💰 Tabela de Tarifas

| Permanência        | Valor         |
|--------------------|---------------|
| Até 15 min         | **Gratuito**  |
| 16 min a 60 min    | R$ 1,50       |
| Acima de 60 min    | R$ 1,50 + R$ 1,00 por hora extra completa |

---

## 🕐 Horário de Funcionamento

Segunda a Sábado, das **08h00 às 18h00**.

O sistema bloqueia automaticamente registros fora deste horário.

---

## 🗂️ Estrutura do Projeto

```
unicesumar-parking/
├── index.html      # Estrutura da interface web
├── style.css       # Tema dark tech (variáveis CSS, responsividade)
├── app.js          # Lógica da interface: estado, renderização e eventos
└── parking.py      # Versão CLI em Python (menu interativo no terminal)
```

---

## 🚀 Como Usar

### Versão Web

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/unicesumar-parking.git
   ```
2. Abra o arquivo `index.html` diretamente no navegador — sem servidor necessário.

### Versão Terminal (Python)

**Requisitos:** Python 3.6+

```bash
python parking.py
```

Menu interativo com as opções:
```
[1] Entrada de veículo
[2] Saída de veículo
[3] Status do estacionamento
[4] Encerrar dia
[0] Encerrar o sistema
```

---

## 🛠️ Tecnologias Utilizadas

**Web**
- HTML5 semântico
- CSS3 com variáveis customizadas e design responsivo
- JavaScript puro (Vanilla JS) — sem frameworks ou dependências externas
- Fontes: [Syne](https://fonts.google.com/specimen/Syne) + [DM Sans](https://fonts.google.com/specimen/DM+Sans) (Google Fonts)

**CLI**
- Python 3 (módulo `datetime` nativo)

---

## 📐 Arquitetura

O projeto segue uma arquitetura simples e bem comentada:

- **Estado centralizado** em variáveis globais (`veiculos`, `totalArrecadado`, `historico`)
- **Separação de responsabilidades**: lógica de negócio (`calcularValor`, `isAberto`) separada da lógica de interface (`renderAll`, `showToast`)
- **Renderização reativa**: toda alteração de estado chama `renderAll()` para atualizar a UI
- **Relógio em tempo real** via `setInterval` — atualiza minutos de permanência a cada segundo
- **Espelhamento Python/JS**: as regras de negócio (tarifas, validações) são idênticas nas duas versões

---

## 📱 Responsividade

A interface se adapta automaticamente para telas menores:

- **Desktop**: grid de 4 colunas (métricas) + layout de 2 colunas (operações | pátio)
- **Mobile (≤768px)**: grid de 2 colunas nas métricas, layout em coluna única

---

## 👨‍💻 Autor

Desenvolvido como projeto acadêmico para a disciplina de programação da **UniCesumar**.

---

## 📄 Licença

Este projeto é de uso acadêmico. Sinta-se livre para estudar, modificar e reutilizar o código.
