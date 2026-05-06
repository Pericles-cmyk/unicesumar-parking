# ============================================================
# UniCesumar Parking — parking.py
# Sistema de Gerenciamento via Terminal (CLI)
# Funciona de segunda a sábado, das 08h às 18h
# ============================================================

# Importa a classe datetime do módulo nativo do Python.
# Usada para capturar e comparar horários de entrada e saída.
from datetime import datetime


# ===== ESTADO GLOBAL =====

# Dicionário que armazena os veículos atualmente no pátio.
# Chave: placa (string) | Valor: {"tipo": str, "entrada": datetime}
veiculos = {}

# Lista dos tipos de veículos aceitos pelo sistema.
TIPOS_VALIDOS = ["motocicleta", "carro", "camionete"]

# Acumulador do valor total arrecadado durante o dia (float).
total_arrecadado = 0.0

# Contador de veículos que saíram sem pagar (permanência ≤ 15 min).
total_isentos = 0

# Lista com o histórico de todos os veículos que já saíram no dia.
# Cada entrada é um dicionário com: placa, tipo, entrada, valor.
historico_dia = []


# ============================================================
# FUNÇÕES DE LÓGICA
# ============================================================

def calcular_valor(minutos):
    """
    Calcula o valor a cobrar com base no tempo de permanência.

    Regras:
        - Até 15 min          → isento (R$ 0,00)
        - 16 min a 60 min     → tarifa base (R$ 1,50)
        - Acima de 60 min     → R$ 1,50 + R$ 1,00 por hora extra completa

    Parâmetros:
        minutos (int): Tempo de permanência em minutos.

    Retorno:
        float: Valor a cobrar em reais.
    """
    if minutos <= 15:
        return 0.0  # Isento — saída gratuita

    elif minutos <= 60:
        return 1.50  # Apenas a tarifa base

    else:
        # Desconta a primeira hora (já coberta pela tarifa base)
        # e conta apenas as horas cheias adicionais
        horas_extras = (minutos - 60) // 60  # divisão inteira
        return 1.50 + horas_extras * 1.00


# ============================================================
# OPERAÇÕES PRINCIPAIS
# ============================================================

def entrada_veiculo(placa, tipo, hora_entrada):
    """
    Registra a entrada de um veículo no estacionamento.

    Validações realizadas (nessa ordem):
        1. Horário de funcionamento (08h às 18h)
        2. Tipo de veículo válido
        3. Placa já cadastrada no pátio

    Parâmetros:
        placa (str):             Placa do veículo (ex: "ABC1234").
        tipo (str):              Tipo do veículo ("motocicleta", "carro" ou "camionete").
        hora_entrada (datetime): Momento exato da entrada.
    """
    # Valida horário de funcionamento usando o atributo .hour do datetime
    if not (8 <= hora_entrada.hour < 18):
        print(f" Fora do horário de funcionamento! Atendemos das 08h00 às 18h00.")
        return  # Encerra a função sem registrar

    # Valida se o tipo informado está na lista de aceitos
    if tipo not in TIPOS_VALIDOS:
        print(f" Tipo '{tipo}' inválido. Use: {', '.join(TIPOS_VALIDOS)}")
        return

    # Verifica se a placa já existe como chave no dicionário de veículos
    if placa in veiculos:
        print(f" Veículo {placa} já está estacionado.")
        return

    # Registra o veículo: chave = placa, valor = dicionário com tipo e hora
    veiculos[placa] = {"tipo": tipo, "entrada": hora_entrada}

    # Formata a hora com strftime para exibir apenas HH:MM
    print(f" Entrada registrada: {placa} ({tipo}) às {hora_entrada.strftime('%H:%M')}")


def saida_veiculo(placa, hora_saida):
    """
    Registra a saída de um veículo, calcula o tempo e cobra o valor.

    Fluxo:
        1. Verifica se a placa existe no pátio
        2. Remove o veículo do dicionário (pop)
        3. Calcula a permanência em minutos
        4. Calcula e exibe o valor cobrado
        5. Atualiza o histórico e os totais do dia

    Parâmetros:
        placa (str):           Placa do veículo.
        hora_saida (datetime): Momento exato da saída.
    """
    # Declara que as variáveis abaixo são as globais (não locais)
    global total_arrecadado, total_isentos

    # Verifica se a placa existe no pátio antes de prosseguir
    if placa not in veiculos:
        print(f" Placa não encontrada, por favor digitar a placa correta.")
        return

    # .pop() remove a chave do dicionário E retorna o valor associado
    dados   = veiculos.pop(placa)
    entrada = dados["entrada"]
    tipo    = dados["tipo"]

    # Calcula o tempo de permanência:
    # subtração de datetimes retorna um timedelta → .total_seconds() converte para segundos
    # // 60 divide por 60 (inteiro) → minutos completos
    minutos = int((hora_saida - entrada).total_seconds() // 60)

    valor = calcular_valor(minutos)
    total_arrecadado += valor

    # Adiciona registro ao histórico do dia
    historico_dia.append({
        "placa":   placa,
        "tipo":    tipo,
        "entrada": entrada.strftime("%H:%M"),
        "valor":   valor
    })

    # Incrementa isentos e exibe resultado
    if valor == 0:
        total_isentos += 1
        print(f" {placa} | {minutos} min | ISENTO")
    else:
        print(f" {placa} | {minutos} min | R$ {valor:.2f}")


# ============================================================
# RELATÓRIOS
# ============================================================

def status():
    """
    Exibe o painel administrativo com:
        - Quantidade de veículos por tipo no pátio
        - Total de veículos atualmente estacionados
        - Valor total arrecadado no dia
        - Quantidade de veículos isentos (que já saíram)
    """
    # Dict comprehension: inicializa contagem zerada para cada tipo
    contagem = {t: 0 for t in TIPOS_VALIDOS}

    # Itera apenas sobre os valores do dicionário (ignora as chaves/placas)
    for v in veiculos.values():
        contagem[v["tipo"]] += 1  # Incrementa o contador do tipo correspondente

    print("\n ===== PAINEL DO ADMINISTRADOR =====")
    for tipo, qtd in contagem.items():
        # .capitalize() coloca a 1ª letra maiúscula
        # :<12 alinha o texto à esquerda em campo de 12 caracteres
        print(f" {tipo.capitalize():12}: {qtd} veículo(s)")

    print(f" {'Total estac.':12}: {len(veiculos)} veículo(s)")
    print(f" {'Arrecadado':12}: R$ {total_arrecadado:.2f}")
    print(f" {'Isentos':12}: {total_isentos} veículo(s)")
    print(" ====================================\n")


def encerrar_dia():
    """
    Encerra o expediente do dia.

    Ações:
        1. Exibe relatório detalhado de todos os veículos que saíram
        2. Remove os veículos ainda presentes no pátio
        3. Exibe o painel final com os totais do dia
    """
    print("\n ========= ENCERRAMENTO DO DIA =========")

    # Exibe o histórico apenas se houver registros
    if historico_dia:
        # Cabeçalho da tabela com formatação de colunas
        print(f"\n {'PLACA':<10} {'TIPO':<12} {'ENTRADA':<10} {'VALOR'}")
        print(f" {'-' * 45}")

        for reg in historico_dia:
            # Operador ternário: exibe "ISENTO" ou o valor formatado com 2 casas decimais
            valor_fmt = "ISENTO" if reg["valor"] == 0 else f"R$ {reg['valor']:.2f}"
            print(f" {reg['placa']:<10} {reg['tipo'].capitalize():<12} {reg['entrada']:<10} {valor_fmt}")
    else:
        print("\n Nenhum veículo registrou saída hoje.")

    # Remove os veículos ainda no pátio ao encerrar
    if veiculos:
        print(f"\n {len(veiculos)} veículo(s) ainda no pátio foram removidos.")
        veiculos.clear()  # Esvazia o dicionário completamente

    print()
    status()  # Exibe o painel final com os totais


# ============================================================
# MENU INTERATIVO (LOOP PRINCIPAL)
# ============================================================

def menu():
    """
    Loop principal do sistema.
    Exibe o menu e direciona para as funções conforme a opção digitada.
    Continua rodando até que a opção '0' seja escolhida.
    """
    print("\n===== UniCesumar Parking =====")

    # Loop infinito — encerrado pelo 'break' na opção '0'
    while True:
        print("\n ========= MENU =========")
        print(" [1] Entrada de veículo")
        print(" [2] Saída de veículo")
        print(" [3] Status do estacionamento")
        print(" [4] Encerrar dia")
        print(" [0] Encerrar o sistema")

        # .strip() remove espaços em branco acidentais ao redor da entrada
        op = input("Opção: ").strip()

        if op == "1":
            placa = input(" Placa: ").upper().strip()
            tipo  = input(f" Tipo {TIPOS_VALIDOS}: ").lower().strip()
            # datetime.now() captura o horário exato do sistema neste momento
            entrada_veiculo(placa, tipo, datetime.now())

        elif op == "2":
            placa = input(" Placa: ").upper().strip()
            saida_veiculo(placa, datetime.now())

        elif op == "3":
            status()

        elif op == "4":
            encerrar_dia()

        elif op == "0":
            print(" Sistema encerrado.")
            break  # Sai do loop while e encerra o programa

        else:
            print(" Opção inválida.")


# ============================================================
# PONTO DE ENTRADA
# ============================================================

# __name__ vale "__main__" quando o arquivo é executado diretamente.
# Se for importado por outro módulo, o menu() NÃO será chamado automaticamente.
if __name__ == "__main__":
    menu()
