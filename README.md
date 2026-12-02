# Nuvem de Palavras Interativa

Aplicação web simples para coletar respostas do público em tempo real e exibir os resultados em uma nuvem de palavras dinâmica — ideal para palestras, treinamentos, reuniões e eventos.

## Como funciona

O sistema é dividido em três telas principais:

1. **Painel Administrativo (`index.html`)**
   * Crie novos formulários com título, descrição e quantas perguntas quiser.
   * Copie o link público ou gere um **QR Code** (com opção de baixar em PNG) para compartilhar com os participantes.
   * Abra ou encerre o recebimento de respostas a qualquer momento.

2. **Formulário Público (`form.html`)**
   * Os participantes acessam pelo link ou escaneiam o QR Code no celular.
   * Respondem às perguntas rapidamente, sem precisar fazer login.

3. **Telão de Apresentação (`painel.html`)**
   * Exibe a nuvem de palavras se formando em tempo real conforme as respostas chegam.
   * Palavras mais repetidas ganham destaque e tamanho maior automaticamente.
   * Possui modo **Tela Cheia** e opção de exibir o **QR Code** diretamente no telão para facilitar a participação.

## Como usar em um evento

1. Acesse o painel administrativo e crie o formulário do seu evento.
2. Clique em **Abrir Telão** na tela que será projetada para o público.
3. Clique em **Mostrar QR Code** no telão (ou envie o link público no chat).
4. Acompanhe as palavras surgindo ao vivo na tela.