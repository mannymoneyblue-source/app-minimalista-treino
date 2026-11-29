# APP minimalista de treino

Aplicação pessoal para planear, registar e acompanhar treinos, com prioridade ao funcionamento offline.

## Tecnologias

- React
- TypeScript
- Vite
- lucide-react

## Executar localmente

```bash
npm install
npm run dev
```

## Estado atual

- Interface inicial com tema claro/escuro e navegação lateral
- Biblioteca de exercícios personalizados
- Registo de treino série por série
- Temporizador de descanso com pausa, retoma, avanço de 10 segundos e opção para saltar o descanso
- Histórico básico de sessões
- Persistência provisória no navegador com localStorage

## Ainda por implementar

- Base de dados local robusta
- Rotinas semanais, personalizadas e treinos livres
- Estatísticas completas e metas
- Exportação JSON e CSV
- Cópias de segurança automáticas
- Sincronização com Google Drive
- Testes e validação de todas as funcionalidades

O projeto está preparado como aplicação web React/Vite para continuar o desenvolvimento no Lovable. A persistência atual usa localStorage e não deve ser considerada uma solução definitiva de armazenamento ou sincronização.
