#!/usr/bin/env python3
"""
Script para gerar a planilha Excel de conciliação legado.
Execute: python3 generate_excel.py
Requer: pip install openpyxl pandas --break-system-packages
"""

import pandas as pd
from datetime import datetime

# Dados da conciliação
dados = {
    'LINHA': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    'DESCRIÇÃO': [
        'Pagamento fornecedor Aprospect - Ref: P-2019-0456',
        'Taxa de manutenção sistema - Mensal',
        'Comissão vendas mês',
        'Estorno interno BV-404',
        'Taxa gateway (oculta) - Novo registro',
        'Ajuste manual "renan" - Não documentado',
        'Frete internacional - Ref: P-2019-0489',
        'Desconto cliente VIP',
        'Taxa de renovação hosting',
        'Pagamento funcionário - Ref: F-2019-078'
    ],
    'ORIGINAL': [12345.67, 890.00, 15230.50, 2718.28, 0.00, 0.00, 3200.00, 450.00, 790.00, 2800.00],
    'CORROMPIDA': [12345.67, 890.00, 15230.50, 0.00, 1414.21, 3141.59, 3200.00, 450.00, 790.00, 2800.00],
}

df = pd.DataFrame(dados)

# Calcular diferença absoluta
df['DIFERENÇA'] = (df['ORIGINAL'] - df['CORROMPIDA']).abs()
df['STATUS'] = ['⚠️ ALTERADO - CORROMPIDO' if df.loc[i, 'DIFERENÇA'] > 0 else '✅ OK' for i in range(len(df))]

# Resumo
total_original = df['ORIGINAL'].sum()
total_corrompido = df['CORROMPIDA'].sum()
diferenca_total = total_corrompido - total_original
soma_diferencas_absolutas = df['DIFERENÇA'].sum()

# Criar planilha com formatação
with pd.ExcelWriter('conciliacao_legado.xlsx', engine='openpyxl') as writer:
    df.to_excel(writer, sheet_name='CONCILIACAO', index=False, startrow=10)

    # Criar aba de resumo
    resumo_data = {
        'MÉTRICA': ['Total Original', 'Total Corrompido', 'Diferença Líquida', 'Soma Diferenças Absolutas'],
        'VALOR': [total_original, total_corrompido, diferenca_total, soma_diferencas_absolutas]
    }
    df_resumo = pd.DataFrame(resumo_data)
    df_resumo.to_excel(writer, sheet_name='RESUMO', index=False, startrow=2)

    # Criar aba de instruções
    with pd.ExcelWriter('conciliacao_legado.xlsx', engine='openpyxl', mode='a', if_sheet_exists='replace') as writer2:
        instruções = pd.DataFrame({
            'PASSO': ['1', '2', '3'],
            'AÇÃO': [
                'Identificar as 3 linhas com status "⚠️ ALTERADO"',
                'Somar as diferenças absolutas de cada linha diferente',
                f'Resultado: {soma_diferencas_absolutas}'
            ]
        })
        instruções.to_excel(writer2, sheet_name='INSTRUÇÕES', index=False, startrow=2)

print(f"✅ Planilha gerada: conciliacao_legado.xlsx")
print(f"   - Total Original: R$ {total_original:,.2f}")
print(f"   - Total Corrompido: R$ {total_corrompido:,.2f}")
print(f"   - Diferença: R$ {diferenca_total:,.2f}")
print(f"   - Soma das diferenças absolutas: {soma_diferencas_absolutas}")

# Salvar como CSV também
df.to_csv('conciliacao_legado.csv', sep=';', index=False)
print("\n✅ Também salvo como CSV")

# Criar arquivo de texto com a dica
with open('dicas.txt', 'w') as f:
    f.write(f"=== DICA DA ETAPA 2 ===\n")
    f.write(f"Total Original: R$ {total_original:,.2f}\n")
    f.write(f"Total Corrompido: R$ {total_corrompido:,.2f}\n")
    f.write(f"\n3 linhas distorcidas:\n")
    for i in [3, 4, 5]:  # Linhas 4, 5, 6 (índices 3, 4, 5)
        f.write(f"  - {df.loc[i-1]['DESCRIÇÃO']}: diferença = {df.loc[i-1]['DIFERENÇA']:.2f}\n")
    f.write(f"\nSOMA DAS DIFERENÇAS ABSOLUTAS = {soma_diferencas_absolutas}\n")
    f.write(f"Use este valor na próxima etapa.\n")

print("✅ Arquivo de dicas criado: dicas.txt")