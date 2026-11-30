# VisioFace — Reconhecimento facial inteligente

Projeto acadêmico de reconhecimento facial com cadastro pelo nome e imagens, identificação de rostos conhecidos e opção de cadastro quando a pessoa não é reconhecida.

## Tecnologias
- React + TypeScript + Vite
- face-api.js
- Tailwind CSS

## Executar localmente
1. Instale Node.js (versão LTS recomendada).
2. Na pasta do projeto, execute `npm install`.
3. Execute `npm run dev`.
4. Abra o endereço local indicado pelo Vite no navegador.
5. Autorize o uso da câmera. Também é possível selecionar uma imagem, se o recurso estiver disponível na interface.

Os modelos de reconhecimento estão na pasta `public/models`.

## Funcionalidades
- Detecção de rostos na câmera/imagem.
- Comparação com imagens cadastradas.
- Exibição do nome quando houver correspondência.
- Aviso de rosto desconhecido e opção de cadastro.
- Cadastro apenas com nome e imagem, com fotos adicionais opcionais.

## Observação sobre dados
Use imagens apenas com autorização das pessoas retratadas. O projeto é demonstrativo/acadêmico; o indicador de compatibilidade exibido não representa uma probabilidade estatística calibrada. Evite publicar imagens faciais ou dados biométricos de participantes.
