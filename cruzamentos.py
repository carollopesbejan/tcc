import sys
import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency, fisher_exact

# 1. Leitura da aba Dados (266 respostas; descarta a linha de rodape)
d = pd.read_excel(sys.argv[1], sheet_name="Dados", header=0)
d = d[d.iloc[:, 1].notna()].reset_index(drop=True)
Q = {i: d.iloc[:, i].astype(str) for i in range(1, 19)}  # coluna 18 = Q12 recodificada

# 2. Agrupamentos (prefixo do texto da resposta)
def grupo(s, prefixos, sim, nao):
    return s.map(lambda x: sim if x.startswith(prefixos) else nao)

q8  = grupo(Q[8],  "Acontece", "Recompra", "Nunca/raramente")
q9  = grupo(Q[9],  ("Às", "Freq"), "Descarta", "Nunca/raramente")
q13 = grupo(Q[13], ("Usaria", "Provavel"), "Usaria", "Talvez/Nao")
q13_4 = Q[13]  # quatro niveis, sem agrupar
q14 = grupo(Q[14], "Sim", "Ajudaria muito", "Pouco/Nao")
q15 = grupo(Q[15], "Sim", "Motivaria", "Indiferente/Nao")
q16 = grupo(Q[16], "Sim", "Motivaria muito", "Menos")
q11 = Q[11].map(lambda x: "Nao faz ideia" if x.startswith("Não faço")
                else "Nao perde" if x.startswith("Não perco") else "Sabe que perde")
q12 = Q[18].map(lambda x: "Fundo" if x.startswith("Esquecidos")
                else "Data" if x.startswith("Esqueço") else "Outros")

# 3. Teste qui-quadrado + V de Cramer (+ Fisher e Yates nas tabelas 2x2)
def testar(nome, a, b):
    t = pd.crosstab(a, b)
    chi2, p, gl, esp = chi2_contingency(t, correction=False)
    v = np.sqrt(chi2 / (t.values.sum() * (min(t.shape) - 1)))
    extra = ""
    if t.shape == (2, 2):
        extra = (f" | Fisher p={fisher_exact(t.values)[1]:.4f}"
                 f" | Yates p={chi2_contingency(t, correction=True)[1]:.4f}")
    print(f"{nome}: chi2={chi2:.2f} gl={gl} p={p:.4g} Bonferroni p={min(1, p * 9):.4g}"
          f" V={v:.3f} menor E={esp.min():.1f}{extra}")
    print((pd.crosstab(a, b, normalize="index") * 100).round(1), "\n")

# 4. Validacao: deve reproduzir C4, C7 e C9 da aba Cruzamentos
testar("C4 Q8 x Q9", q8, q9)
testar("C7 Q9 x Q13", q9, q13)
testar("C9 Q11 x Q13", q11, q13)

# 5. Os nove cruzamentos novos
testar("N1 Q15 x Q13", q15, q13)
testar("N2 Q16 x Q13", q16, q13)
testar("N3 Q13(4) x Q15", q13_4, q15)
testar("N4 Q13(4) x Q16", q13_4, q16)
testar("N5 Q15 x Q16", q15, q16)
testar("N6 Q12 x Q14", q12, q14)
testar("N7 Q11 x Q16", q11, q16)
testar("N8 Q8 x Q14", q8, q14)
testar("N9 Q9 x Q15", q9, q15)

# 6. Bootstrap da diferenca do N1 (85,1% vs 37,0%)
rng = np.random.default_rng(42)
a, b = q15.values, q13.values
difs = []
for _ in range(5000):
    i = rng.integers(0, len(a), len(a))
    aa, bb = a[i], b[i]
    difs.append(100 * ((bb[aa == "Motivaria"] == "Usaria").mean()
                       - (bb[aa != "Motivaria"] == "Usaria").mean()))
print("IC 95% da diferenca N1:", np.percentile(difs, [2.5, 97.5]).round(1))
