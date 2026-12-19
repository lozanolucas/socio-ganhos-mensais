# SócioPay

Crie uma aplicação web de gestão financeira pessoal, voltada exclusivamente para o controle dos meus ganhos como sócio de uma empresa.

## 1. Objetivo do sistema

Minha remuneração é composta por duas fontes de receita:

- Participação de 4% sobre o faturamento bruto da empresa.
- Comissão de 5% sobre as vendas realizadas diretamente por mim.

O objetivo é centralizar essas informações, automatizar os cálculos e acompanhar quanto tenho a receber em cada mês.

## 2. Dashboard principal

Crie um dashboard com quatro indicadores:

- Faturamento bruto da empresa.
- Ganhos sobre o faturamento.
- Comissões de vendas próprias.
- Total a receber.

O indicador de total a receber deve ter maior destaque visual.

Disponibilize um filtro de mês e ano para consultar os resultados de diferentes períodos.

## 3. Calculadora de participação

Crie uma seção com os seguintes campos:

- Faturamento bruto da empresa (R$).
- Percentual de participação (%), preenchido inicialmente com 4%, mas permitindo alterações.
- Valor a receber, calculado automaticamente.

Fórmula:

Valor a receber = Faturamento bruto × Percentual de participação ÷ 100.

O cálculo deve ser atualizado em tempo real sempre que algum campo for alterado.

## 4. Comissões de vendas próprias

Crie uma seção para registrar manualmente os valores das minhas comissões.

Não é necessário informar o valor bruto da venda nem calcular os 5%, pois informarei diretamente o valor que tenho direito a receber.

Cada lançamento deve permitir:

- Valor da comissão (R$).
- Descrição da venda (opcional).
- Data do lançamento.

Disponibilize a possibilidade de adicionar, editar e excluir lançamentos.

O sistema deve somar automaticamente todas as comissões registradas no mês selecionado.

## 5. Resumo financeiro

Apresente um resumo consolidado dos ganhos:

- Ganhos sobre o faturamento bruto.
- Total de comissões sobre vendas próprias.
- Total geral a receber.

Exemplo de funcionamento:

- Faturamento bruto: R$ 150.000,00.
- Participação: 4%.
- Ganhos sobre o faturamento: R$ 6.000,00.
- Comissões de vendas próprias: R$ 1.500,00.
- Total a receber: R$ 7.500,00.

## 6. Controle de recebimentos

Permita registrar os valores efetivamente recebidos, inclusive pagamentos parciais.

Apresente os seguintes indicadores:

- Total a receber.
- Total recebido.
- Saldo pendente.

Cada mês deve possuir um status automático:

- Pendente.
- Parcialmente recebido.
- Recebido.

## 7. Histórico financeiro

Crie uma página de histórico mensal contendo:

- Mês e ano.
- Faturamento bruto.
- Percentual de participação.
- Ganhos sobre o faturamento.
- Comissões de vendas.
- Total a receber.
- Valor recebido.
- Saldo pendente.
- Status do recebimento.

Permita consultar e editar os registros anteriores sem alterar os dados dos demais meses.

## 8. Relatórios

Crie uma página de relatórios com:

- Evolução dos ganhos mensais.
- Total de ganhos no ano.
- Média mensal de ganhos.
- Melhor mês do ano.
- Comparação entre ganhos sobre faturamento e comissões próprias.

Utilize gráficos modernos e de fácil interpretação.

## 9. Estrutura de navegação

Crie um menu lateral com as seguintes opções:

- Visão Geral.
- Lançamentos.
- Recebimentos.
- Histórico.
- Relatórios.
- Configurações.

## 10. Identidade visual

Desenvolva uma interface com aparência de um SaaS financeiro premium.

Características:

- Design moderno e minimalista.
- Fundo escuro.
- Cards com tons de cinza escuro.
- Verde para valores financeiros positivos.
- Branco para textos principais.
- Amarelo para recebimentos pendentes.
- Tipografia moderna.
- Ícones minimalistas.
- Excelente organização visual.
- Layout responsivo para computadores, tablets e celulares.

Evite excesso de informações, elementos decorativos e funcionalidades desnecessárias.

## 11. Requisitos técnicos

- Interface completamente em português do Brasil.
- Valores monetários no padrão brasileiro (R$).
- Datas no formato DD/MM/AAAA.
- Cálculos automáticos em tempo real.
- Autenticação individual para garantir a privacidade dos dados.
- Banco de dados persistente para armazenamento dos registros.
- Validação dos campos de entrada.
- Salvamento dos registros financeiros.
- Confirmação antes de excluir informações.
- Possibilidade de exportar o histórico em CSV.
- Todos os botões, filtros, gráficos e funcionalidades devem funcionar efetivamente.

Desenvolva uma aplicação completa e funcional, não apenas um protótipo visual. Priorize simplicidade, velocidade e praticidade na utilização diária.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://socio-ganhos-mensais.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3055dcea-4609-4879-add3-f8bc818ce35e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
