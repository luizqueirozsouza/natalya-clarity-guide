@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ============================================================
echo   Publicar site da Natalia - iniciar servico
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado.
  echo Instale a versao LTS em https://nodejs.org e rode este arquivo de novo.
  echo Detalhes em skills\publicar-site-natalia\SETUP.md
  pause
  exit /b 1
)

where cloudflared >nul 2>nul
if errorlevel 1 (
  echo [ERRO] cloudflared nao encontrado.
  echo Instale com:  winget install --id Cloudflare.cloudflared
  echo Detalhes em skills\publicar-site-natalia\SETUP.md
  pause
  exit /b 1
)

if not exist ".mcp-publicar.env" (
  for /f "delims=" %%k in ('node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"') do set "NOVA_CHAVE=%%k"
  > ".mcp-publicar.env" echo MCP_PUBLICAR_KEY=!NOVA_CHAVE!
)

for /f "tokens=1,* delims==" %%a in (.mcp-publicar.env) do set "MCP_PUBLICAR_KEY=%%b"

echo ------------------------------------------------------------
echo   CHAVE DE API (cole no ChatGPT junto com a URL do tunel):
echo.
echo   !MCP_PUBLICAR_KEY!
echo.
echo ------------------------------------------------------------
echo.

start "Publicar - Servidor MCP" cmd /k "node scripts\mcp-publicar.mjs"
timeout /t 2 >nul

echo Abrindo o tunel. Copie a URL https://...trycloudflare.com que
echo aparecer na janela "Publicar - Tunel".
echo.
start "Publicar - Tunel" cmd /k "cloudflared tunnel --url http://127.0.0.1:8899"

echo.
echo Deixe as DUAS janelas abertas enquanto for publicar.
echo Para encerrar tudo, use parar-publicacao.bat
pause
