# LinkBox Cloud

A interface web usa o Chromium diretamente, transmitido pelo Selkies da LinuxServer.io. A versão Electron para desktop continua intacta.

## Publicação no ShardCloud

1. Crie uma imagem Docker personalizada (plano Core ou superior), selecionando este repositório, branch main e Dockerfile na raiz.
2. Implante a imagem como aplicação. Não selecione o runtime Node.js e não substitua o ENTRYPOINT.
3. Configure porta HTTP interna 80 (ou o PORT fornecido pela plataforma), proxy HTTPS e suporte a WebSocket.
4. Copie cloud/LinkBox.env.example para as variáveis de execução. Substitua PASSWORD por uma senha aleatória exclusiva de pelo menos 20 caracteres e SELKIES_ALLOWED_ORIGINS pela origem HTTPS real do app, sem barra final. Não publique a senha no Git.
5. Restrinja o acesso por rede privada ou proxy de autenticação robusta (por exemplo MFA) em todas as rotas, inclusive WebSockets, antes de expor a aplicação na internet. A autenticação básica do Selkies por si só é recomendada apenas em redes confiáveis. Se o provedor não suportar essa proteção, não publique o navegador diretamente na internet.
6. Abra o endereço autorizado e use a barra de endereços do Chromium.

## Recursos

Sugestão inicial: 2 GB de RAM ou mais, 1 GB de memória compartilhada (/dev/shm), se disponível. Monte um volume persistente em /config para preservar cookies e favoritos entre recriações. Não monte o socket Docker nem diretórios sensíveis do host. Não use modo privilegiado. Mantenha a imagem atualizada. Restrinja o acesso a redes privadas e serviços internos quando possível.

É uma sessão pessoal compartilhada, não um sistema multiusuário. A interface é a do Chromium, não a interface original do Electron. O Dockerfile ainda precisa de validação no ambiente real do ShardCloud. Se houver erro, confira logs, porta, WebSockets e permissões do ambiente.

Referências:
- https://docs.linuxserver.io/images/docker-chromium/
- https://docs.linuxserver.io/selkies/user-guide/security/
- https://shardcloud.app/pt-br/resources/custom-docker-images
