# `src/utils/appVersion.ts`

> Expõe a versão atual do app (SemVer) a partir do `package.json`.

## O que faz

- Exporta `APP_VERSION` (string) lida do `version` de `package.json` para exibição na UI e referência centralizada.

## Relações

- **Usa:** `package.json`.
- **Usado por:** `src/pages/settings.tsx` (rodapé discreto com a versão).

## Notas

- Ao publicar mudanças, sincronizar `package.json` e `CHANGELOG.md` (ver regra de versionamento no `AGENTS.md`).
