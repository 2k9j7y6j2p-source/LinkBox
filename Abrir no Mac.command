#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v npm >/dev/null; then
  echo 'Instale o Node.js em https://nodejs.org/ e execute este arquivo novamente.'
  read -r -p 'Pressione Enter para fechar...'; exit 1
fi
if [ ! -x node_modules/.bin/electron ]; then npm install --no-audit --no-fund || { read -r -p 'Falha ao instalar. Pressione Enter...'; exit 1; }; fi
npm start
