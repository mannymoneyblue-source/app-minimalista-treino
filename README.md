# APP minimalista de treino

Aplicação desktop pessoal para planear, registar e acompanhar treinos, com prioridade ao funcionamento offline.

## Estado atual

Primeira fundação criada: interface React, navegação, criação de exercícios, registo básico de sessões, temporizador de descanso e persistência local no navegador/WebView. As áreas de rotinas, estatísticas e metas ainda estão por implementar.

## Stack

- Tauri 2 para a aplicação desktop
- React + TypeScript + Vite para a interface
- Persistência local provisória com localStorage
- SQLite será integrado numa fase posterior

## Desenvolvimento da interface

```bash
npm install
npm run dev
```

## Executar como aplicação desktop

Instala primeiro as dependências do sistema indicadas na documentação oficial do Tauri para Linux ou Windows. Depois:

```bash
npm install
npm run desktop:dev
```

Para gerar instaladores:

```bash
npm run desktop:build
```

## Próximas fases

1. Integrar SQLite para armazenamento local robusto.
2. Implementar rotinas semanais, personalizadas e treinos livres.
3. Completar histórico, estatísticas e metas.
4. Implementar cópias de segurança e sincronização Google Drive.
5. Testar e gerar pacotes para Linux e Windows.

A sincronização Google Drive ainda não está implementada. O projeto é independente do Citanda.
